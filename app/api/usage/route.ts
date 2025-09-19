import { type NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

interface UsageData {
  scenariosGenerated: number
  reportsGenerated: number
  lastUpdated: string
}

const USAGE_FILE = path.join(process.cwd(), "data", "usage.json")

// Ensure data directory exists
function ensureDataDirectory() {
  const dataDir = path.dirname(USAGE_FILE)
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }
}

// Read usage data
function readUsageData(): UsageData {
  ensureDataDirectory()

  if (!fs.existsSync(USAGE_FILE)) {
    const initialData: UsageData = {
      scenariosGenerated: 0,
      reportsGenerated: 0,
      lastUpdated: new Date().toISOString(),
    }
    fs.writeFileSync(USAGE_FILE, JSON.stringify(initialData, null, 2))
    return initialData
  }

  const data = fs.readFileSync(USAGE_FILE, "utf8")
  return JSON.parse(data)
}

// Write usage data
function writeUsageData(data: UsageData) {
  ensureDataDirectory()
  fs.writeFileSync(USAGE_FILE, JSON.stringify(data, null, 2))
}

function calculateFlexpriceUsage(scenariosGenerated: number, reportsGenerated: number) {
  const scenarioCost = 0.1 // ₹0.10 per scenario
  const reportCost = 0.5 // ₹0.50 per report

  const totalCost = scenariosGenerated * scenarioCost + reportsGenerated * reportCost

  return {
    scenarioUsage: {
      count: scenariosGenerated,
      unitCost: scenarioCost,
      totalCost: scenariosGenerated * scenarioCost,
    },
    reportUsage: {
      count: reportsGenerated,
      unitCost: reportCost,
      totalCost: reportsGenerated * reportCost,
    },
    totalCost: Math.round(totalCost * 100) / 100,
    currency: "INR",
  }
}

export async function GET() {
  try {
    const usageData = readUsageData()

    const flexpriceApiKey = process.env.FLEXPRICE_API_KEY
    const billingData = calculateFlexpriceUsage(usageData.scenariosGenerated, usageData.reportsGenerated)

    return NextResponse.json({
      ...usageData,
      billing: billingData,
      flexpriceConnected: !!flexpriceApiKey,
    })
  } catch (error) {
    console.error("Usage read error:", error)
    return NextResponse.json({ error: "Failed to read usage data" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type } = body // 'scenario' or 'report'

    const usageData = readUsageData()

    if (type === "scenario") {
      usageData.scenariosGenerated += 1
    } else if (type === "report") {
      usageData.reportsGenerated += 1
    }

    usageData.lastUpdated = new Date().toISOString()
    writeUsageData(usageData)

    return NextResponse.json(usageData)
  } catch (error) {
    console.error("Usage update error:", error)
    return NextResponse.json({ error: "Failed to update usage data" }, { status: 500 })
  }
}
