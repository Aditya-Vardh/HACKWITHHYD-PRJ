import { type NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

interface ScenarioRequest {
  hires: number
  spending: number
  priceChange: number
}

interface ScenarioResponse {
  revenue: number
  expenses: number
  profit: number
  runway: number
  monthlyBreakdown: Array<{
    month: string
    revenue: number
    expenses: number
    profit: number
  }>
}

async function readBaselineFromCSV() {
  try {
    const csvPath = path.join(process.cwd(), "data", "finance.csv")
    const csvData = fs.readFileSync(csvPath, "utf-8")
    const lines = csvData.split("\n").filter((line) => line.trim())
    const headers = lines[0].split(",")

    const data = lines.slice(1).map((line) => {
      const values = line.split(",")
      const row: any = {}
      headers.forEach((header, index) => {
        const value = values[index]
        if (header !== "month" && value) {
          row[header.trim()] = Number.parseFloat(value)
        } else {
          row[header.trim()] = value
        }
      })
      return row
    })

    return {
      totalRevenue: data.reduce((sum, row) => sum + (row.revenue || 0), 0),
      totalExpenses: data.reduce((sum, row) => sum + (row.expenses || 0), 0),
      avgRunway: Math.round(data.reduce((sum, row) => sum + (row.runway_months || 0), 0) / data.length),
      monthlyData: data,
    }
  } catch (error) {
    console.error("Error reading CSV:", error)
    // Fallback to default values
    return {
      totalRevenue: 7200000,
      totalExpenses: 4320000,
      avgRunway: 12,
      monthlyData: [],
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: ScenarioRequest = await request.json()
    const { hires, spending, priceChange } = body

    // Validate input parameters
    if (hires < 0 || hires > 20) {
      return NextResponse.json({ error: "Hires must be between 0 and 20" }, { status: 400 })
    }
    if (spending < 0 || spending > 100000) {
      return NextResponse.json({ error: "Spending must be between 0 and 100,000" }, { status: 400 })
    }
    if (priceChange < 0 || priceChange > 50) {
      return NextResponse.json({ error: "Price change must be between 0% and 50%" }, { status: 400 })
    }

    const baseline = await readBaselineFromCSV()

    // Business logic calculations based on CSV baseline
    const baseSalary = 80000 // Annual salary per engineer
    const priceMultiplier = 1 + priceChange / 100
    const marketingROI = 3.0 // Every rupee in marketing generates 3 rupees in revenue

    // Calculate updated figures
    const revenueIncrease = spending * marketingROI * priceMultiplier
    const salaryExpenses = hires * baseSalary

    const annualRevenue = Math.round(baseline.totalRevenue * priceMultiplier + revenueIncrease)
    const totalExpenses = Math.round(baseline.totalExpenses + salaryExpenses + spending)
    const annualProfit = annualRevenue - totalExpenses

    // Calculate runway
    const bankBalance = 2000000 // 20 lakh in bank
    const monthlyBurn = Math.abs(annualProfit) / 12
    const runway = annualProfit >= 0 ? 999 : Math.max(0, bankBalance / monthlyBurn)

    // Generate monthly breakdown based on CSV data
    const monthlyBreakdown =
      baseline.monthlyData.length > 0
        ? baseline.monthlyData.map((row: any, index: number) => {
            const growthFactor = 1 + index * 0.015 // 1.5% monthly growth
            const monthlyRevenue = Math.round(
              (row.revenue || 0) * priceMultiplier * growthFactor + revenueIncrease / 12,
            )
            const monthlyExpenses = Math.round((row.expenses || 0) + salaryExpenses / 12 + spending / 12)

            return {
              month: row.month,
              revenue: monthlyRevenue,
              expenses: monthlyExpenses,
              profit: monthlyRevenue - monthlyExpenses,
            }
          })
        : [] // Fallback empty array if CSV data unavailable

    const response: ScenarioResponse = {
      revenue: annualRevenue,
      expenses: totalExpenses,
      profit: annualProfit,
      runway: Math.round(runway * 10) / 10,
      monthlyBreakdown,
    }

    // Simulate processing time
    await new Promise((resolve) => setTimeout(resolve, 300))

    return NextResponse.json(response)
  } catch (error) {
    console.error("Scenario calculation error:", error)
    return NextResponse.json({ error: "Failed to calculate scenario" }, { status: 500 })
  }
}
