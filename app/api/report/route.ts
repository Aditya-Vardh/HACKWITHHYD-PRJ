import { type NextRequest, NextResponse } from "next/server"

interface ReportRequest {
  scenario: {
    teamSize: number
    marketingSpend: number
    priceIncrease: number
    revenue: number
    expenses: number
    profit: number
    runway: number
  }
  reportType?: "summary" | "detailed"
}

export async function POST(request: NextRequest) {
  try {
    const body: ReportRequest = await request.json()
    const { scenario, reportType = "summary" } = body

    // Generate report data
    const reportData = {
      id: `report_${Date.now()}`,
      generatedAt: new Date().toISOString(),
      scenario,
      reportType,
      insights: [
        `With ${scenario.teamSize} team members, your annual salary costs are ₹${(scenario.teamSize * 50000).toLocaleString()}`,
        `Marketing spend of ₹${scenario.marketingSpend.toLocaleString()} is expected to generate ₹${(scenario.marketingSpend * 2.5).toLocaleString()} in additional revenue`,
        scenario.profit > 0
          ? `Your business is projected to be profitable with ₹${scenario.profit.toLocaleString()} annual profit`
          : `Your business needs optimization - current loss projection is ₹${Math.abs(scenario.profit).toLocaleString()}`,
        `Current runway projection: ${scenario.runway} months`,
      ],
      recommendations: [
        scenario.teamSize > 15
          ? "Consider optimizing team size for better cost efficiency"
          : "Team size appears optimal",
        scenario.marketingSpend < 10000
          ? "Consider increasing marketing spend for growth"
          : "Marketing spend is well-allocated",
        scenario.profit < 0
          ? "Focus on revenue optimization or cost reduction"
          : "Maintain current profitable trajectory",
      ],
    }

    // Simulate report generation time
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // In a real app, you would generate a PDF here
    // For now, we'll return the report data
    return NextResponse.json({
      success: true,
      reportId: reportData.id,
      downloadUrl: `/api/report/${reportData.id}/download`,
      reportData,
    })
  } catch (error) {
    console.error("Report generation error:", error)
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 })
  }
}
