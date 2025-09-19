import { type NextRequest, NextResponse } from "next/server"

interface BillingData {
  currentPlan: string
  usageThisMonth: {
    scenarios: number
    reports: number
  }
  limits: {
    scenarios: number
    reports: number
  }
  costs: {
    perScenario: number
    perReport: number
    totalThisMonth: number
  }
}

export async function GET() {
  try {
    // Mock Flexprice billing integration
    const billingData: BillingData = {
      currentPlan: "Professional",
      usageThisMonth: {
        scenarios: Math.round(Math.random() * 50),
        reports: Math.round(Math.random() * 20),
      },
      limits: {
        scenarios: 100,
        reports: 50,
      },
      costs: {
        perScenario: 2.5, // ₹2.50 per scenario
        perReport: 10.0, // ₹10.00 per report
        totalThisMonth: 0,
      },
    }

    // Calculate total cost
    billingData.costs.totalThisMonth =
      billingData.usageThisMonth.scenarios * billingData.costs.perScenario +
      billingData.usageThisMonth.reports * billingData.costs.perReport

    return NextResponse.json(billingData)
  } catch (error) {
    console.error("Billing data error:", error)
    return NextResponse.json({ error: "Failed to fetch billing data" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, amount = 1 } = body // 'scenario' or 'report'

    // Mock billing increment
    const cost = type === "scenario" ? 2.5 * amount : 10.0 * amount

    return NextResponse.json({
      success: true,
      type,
      amount,
      cost,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Billing increment error:", error)
    return NextResponse.json({ error: "Failed to update billing" }, { status: 500 })
  }
}
