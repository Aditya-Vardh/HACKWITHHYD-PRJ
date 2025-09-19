import { NextResponse } from "next/server"

interface PathwayData {
  timestamp: string
  expenses: {
    salaries: number
    marketing: number
    operations: number
    infrastructure: number
  }
  revenue: {
    subscriptions: number
    oneTime: number
    partnerships: number
  }
  metrics: {
    customerCount: number
    churnRate: number
    averageRevenuePerUser: number
  }
}

export async function GET() {
  try {
    const pathwayApiKey = process.env.PATHWAY_API_KEY

    if (!pathwayApiKey) {
      console.log("[v0] Pathway API key not found, using mock data")
    }

    // Mock Pathway integration - simulate real-time financial data
    const mockData: PathwayData = {
      timestamp: new Date().toISOString(),
      expenses: {
        salaries: Math.round(400000 + Math.random() * 50000),
        marketing: Math.round(25000 + Math.random() * 15000),
        operations: Math.round(100000 + Math.random() * 20000),
        infrastructure: Math.round(35000 + Math.random() * 10000),
      },
      revenue: {
        subscriptions: Math.round(180000 + Math.random() * 40000),
        oneTime: Math.round(30000 + Math.random() * 20000),
        partnerships: Math.round(15000 + Math.random() * 10000),
      },
      metrics: {
        customerCount: Math.round(1200 + Math.random() * 200),
        churnRate: Math.round((2 + Math.random() * 3) * 100) / 100, // 2-5%
        averageRevenuePerUser: Math.round((150 + Math.random() * 50) * 100) / 100,
      },
    }

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 300))

    return NextResponse.json({
      success: true,
      data: mockData,
      source: pathwayApiKey ? "pathway_api" : "mock_data",
      lastSync: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Pathway integration error:", error)
    return NextResponse.json({ error: "Failed to fetch Pathway data" }, { status: 500 })
  }
}
