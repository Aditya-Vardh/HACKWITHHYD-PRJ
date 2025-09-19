import jsPDF from "jspdf"

interface ScenarioData {
  teamSize: number
  marketingSpend: number
  priceIncrease: number
  revenue: number
  expenses: number
  profit: number
  runway: number
}

interface ReportData {
  scenario: ScenarioData
  insights: string[]
  recommendations: string[]
  monthlyBreakdown?: Array<{
    month: string
    revenue: number
    expenses: number
    profit: number
  }>
}

export class PDFGenerator {
  private doc: jsPDF
  private pageHeight: number
  private pageWidth: number
  private currentY: number
  private margin: number

  constructor() {
    this.doc = new jsPDF()
    this.pageHeight = this.doc.internal.pageSize.height
    this.pageWidth = this.doc.internal.pageSize.width
    this.currentY = 20
    this.margin = 20
  }

  private addHeader() {
    // Company logo placeholder (you could add an actual logo here)
    this.doc.setFillColor(21, 128, 61) // Primary green color
    this.doc.rect(this.margin, 15, 8, 8, "F")

    // Company name
    this.doc.setFontSize(20)
    this.doc.setFont("helvetica", "bold")
    this.doc.text("CFO Helper", this.margin + 12, 21)

    // Report title
    this.doc.setFontSize(16)
    this.doc.setFont("helvetica", "normal")
    this.doc.text("Financial Forecast Report", this.margin, 35)

    // Date
    this.doc.setFontSize(10)
    this.doc.setTextColor(100, 100, 100)
    this.doc.text(`Generated on: ${new Date().toLocaleDateString()}`, this.pageWidth - this.margin - 40, 21)

    // Reset text color
    this.doc.setTextColor(0, 0, 0)
    this.currentY = 50
  }

  private addSection(title: string, content: string[] | string) {
    // Check if we need a new page
    if (this.currentY > this.pageHeight - 40) {
      this.doc.addPage()
      this.currentY = 20
    }

    // Section title
    this.doc.setFontSize(14)
    this.doc.setFont("helvetica", "bold")
    this.doc.text(title, this.margin, this.currentY)
    this.currentY += 10

    // Section content
    this.doc.setFontSize(10)
    this.doc.setFont("helvetica", "normal")

    if (Array.isArray(content)) {
      content.forEach((item, index) => {
        const lines = this.doc.splitTextToSize(`• ${item}`, this.pageWidth - 2 * this.margin)
        lines.forEach((line: string) => {
          if (this.currentY > this.pageHeight - 20) {
            this.doc.addPage()
            this.currentY = 20
          }
          this.doc.text(line, this.margin + 5, this.currentY)
          this.currentY += 5
        })
        this.currentY += 2
      })
    } else {
      const lines = this.doc.splitTextToSize(content, this.pageWidth - 2 * this.margin)
      lines.forEach((line: string) => {
        if (this.currentY > this.pageHeight - 20) {
          this.doc.addPage()
          this.currentY = 20
        }
        this.doc.text(line, this.margin, this.currentY)
        this.currentY += 5
      })
    }

    this.currentY += 10
  }

  private addTable(headers: string[], data: string[][]) {
    const startY = this.currentY
    const cellHeight = 8
    const cellWidth = (this.pageWidth - 2 * this.margin) / headers.length

    // Check if table fits on current page
    if (startY + (data.length + 2) * cellHeight > this.pageHeight - 20) {
      this.doc.addPage()
      this.currentY = 20
    }

    // Table headers
    this.doc.setFillColor(240, 240, 240)
    this.doc.setFont("helvetica", "bold")
    this.doc.setFontSize(9)

    headers.forEach((header, index) => {
      const x = this.margin + index * cellWidth
      this.doc.rect(x, this.currentY, cellWidth, cellHeight, "F")
      this.doc.rect(x, this.currentY, cellWidth, cellHeight, "S")
      this.doc.text(header, x + 2, this.currentY + 5)
    })

    this.currentY += cellHeight

    // Table data
    this.doc.setFont("helvetica", "normal")
    data.forEach((row) => {
      row.forEach((cell, index) => {
        const x = this.margin + index * cellWidth
        this.doc.rect(x, this.currentY, cellWidth, cellHeight, "S")
        this.doc.text(cell, x + 2, this.currentY + 5)
      })
      this.currentY += cellHeight
    })

    this.currentY += 10
  }

  private addKeyMetrics(scenario: ScenarioData) {
    this.doc.setFontSize(14)
    this.doc.setFont("helvetica", "bold")
    this.doc.text("Key Financial Metrics", this.margin, this.currentY)
    this.currentY += 15

    // Create metrics boxes
    const boxWidth = (this.pageWidth - 2 * this.margin - 20) / 3
    const boxHeight = 25
    const startX = this.margin

    const metrics = [
      { label: "Annual Revenue", value: `₹${scenario.revenue.toLocaleString()}`, color: [21, 128, 61] },
      { label: "Total Expenses", value: `₹${scenario.expenses.toLocaleString()}`, color: [234, 88, 12] },
      {
        label: "Net Profit",
        value: `₹${scenario.profit.toLocaleString()}`,
        color: scenario.profit >= 0 ? [132, 204, 22] : [239, 68, 68],
      },
    ]

    metrics.forEach((metric, index) => {
      const x = startX + index * (boxWidth + 10)

      // Box background
      this.doc.setFillColor(metric.color[0], metric.color[1], metric.color[2])
      this.doc.rect(x, this.currentY, boxWidth, boxHeight, "F")

      // Box border
      this.doc.setDrawColor(200, 200, 200)
      this.doc.rect(x, this.currentY, boxWidth, boxHeight, "S")

      // Text
      this.doc.setTextColor(255, 255, 255)
      this.doc.setFontSize(10)
      this.doc.setFont("helvetica", "normal")
      this.doc.text(metric.label, x + 5, this.currentY + 8)

      this.doc.setFontSize(12)
      this.doc.setFont("helvetica", "bold")
      this.doc.text(metric.value, x + 5, this.currentY + 18)
    })

    // Reset text color
    this.doc.setTextColor(0, 0, 0)
    this.currentY += boxHeight + 15
  }

  private addFooter() {
    const footerY = this.pageHeight - 15
    this.doc.setFontSize(8)
    this.doc.setTextColor(100, 100, 100)
    this.doc.text("Generated by CFO Helper - Financial Forecasting Tool", this.margin, footerY)
    this.doc.text(`Page ${this.doc.getCurrentPageInfo().pageNumber}`, this.pageWidth - this.margin - 20, footerY)
  }

  generateReport(reportData: ReportData): Uint8Array {
    // Add header
    this.addHeader()

    // Add executive summary
    const executiveSummary = `This report analyzes a business scenario with ${reportData.scenario.teamSize} team members, ₹${reportData.scenario.marketingSpend.toLocaleString()} in marketing spend, and a ${reportData.scenario.priceIncrease}% price increase. The analysis projects an annual revenue of ₹${reportData.scenario.revenue.toLocaleString()} with total expenses of ₹${reportData.scenario.expenses.toLocaleString()}, resulting in a ${reportData.scenario.profit >= 0 ? "profit" : "loss"} of ₹${Math.abs(reportData.scenario.profit).toLocaleString()} and a runway of ${reportData.scenario.runway} months.`

    this.addSection("Executive Summary", executiveSummary)

    // Add key metrics
    this.addKeyMetrics(reportData.scenario)

    // Add scenario parameters
    const scenarioParams = [
      `Team Size: ${reportData.scenario.teamSize} engineers`,
      `Marketing Investment: ₹${reportData.scenario.marketingSpend.toLocaleString()}`,
      `Price Adjustment: +${reportData.scenario.priceIncrease}%`,
      `Projected Runway: ${reportData.scenario.runway} months`,
    ]
    this.addSection("Scenario Parameters", scenarioParams)

    // Add insights
    this.addSection("Key Insights", reportData.insights)

    // Add recommendations
    this.addSection("Recommendations", reportData.recommendations)

    // Add monthly breakdown table if available
    if (reportData.monthlyBreakdown) {
      this.addSection("Monthly Forecast Breakdown", "")

      const headers = ["Month", "Revenue", "Expenses", "Profit"]
      const tableData = reportData.monthlyBreakdown.map((month) => [
        month.month,
        `₹${month.revenue.toLocaleString()}`,
        `₹${month.expenses.toLocaleString()}`,
        `₹${month.profit.toLocaleString()}`,
      ])

      this.addTable(headers, tableData)
    }

    // Add risk analysis
    const riskFactors = [
      reportData.scenario.runway < 6
        ? "Critical: Runway below 6 months requires immediate action"
        : "Runway appears sustainable",
      reportData.scenario.teamSize > 15 ? "High team costs may impact profitability" : "Team size is manageable",
      reportData.scenario.profit < 0
        ? "Negative profitability requires strategic adjustments"
        : "Positive profitability trajectory",
      reportData.scenario.marketingSpend > 50000
        ? "High marketing spend - monitor ROI closely"
        : "Marketing spend within reasonable limits",
    ]
    this.addSection("Risk Analysis", riskFactors)

    // Add footer to all pages
    const totalPages = this.doc.getNumberOfPages()
    for (let i = 1; i <= totalPages; i++) {
      this.doc.setPage(i)
      this.addFooter()
    }

    return this.doc.output("arraybuffer") as Uint8Array
  }
}

export function generateFinancialReport(reportData: ReportData): Uint8Array {
  const generator = new PDFGenerator()
  return generator.generateReport(reportData)
}

export function downloadPDF(pdfData: Uint8Array, filename = "financial-report.pdf") {
  const blob = new Blob([pdfData], { type: "application/pdf" })
  const url = URL.createObjectURL(blob)

  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  URL.revokeObjectURL(url)
}
