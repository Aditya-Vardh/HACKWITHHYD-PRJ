import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

export async function GET() {
  try {
    const csvPath = path.join(process.cwd(), "data", "finance.csv")

    // Check if file exists
    if (!fs.existsSync(csvPath)) {
      return NextResponse.json({ error: "Finance data not found" }, { status: 404 })
    }

    const csvData = fs.readFileSync(csvPath, "utf-8")
    const lines = csvData.split("\n").filter((line) => line.trim())
    const headers = lines[0].split(",")

    const data = lines.slice(1).map((line) => {
      const values = line.split(",")
      const row: any = {}
      headers.forEach((header, index) => {
        const value = values[index]
        // Convert numeric values
        if (header !== "month" && value) {
          row[header.trim()] = Number.parseFloat(value)
        } else {
          row[header.trim()] = value
        }
      })
      return row
    })

    return NextResponse.json({
      success: true,
      data,
      baseline: {
        totalRevenue: data.reduce((sum, row) => sum + (row.revenue || 0), 0),
        totalExpenses: data.reduce((sum, row) => sum + (row.expenses || 0), 0),
        avgRunway: Math.round(data.reduce((sum, row) => sum + (row.runway_months || 0), 0) / data.length),
      },
    })
  } catch (error) {
    console.error("Error reading CSV:", error)
    return NextResponse.json({ error: "Failed to read finance data" }, { status: 500 })
  }
}
