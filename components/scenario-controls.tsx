"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, DollarSign, TrendingUp, Calculator, Zap, FileText, Download } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { generateFinancialReport, downloadPDF } from "@/lib/pdf-generator"
import { AnimatedSlider } from "./animated-slider"

interface ScenarioData {
  teamSize: number
  marketingSpend: number
  priceIncrease: number
  revenue: number
  expenses: number
  profit: number
  runway: number
}

interface ScenarioControlsProps {
  onScenarioChange: (data: ScenarioData) => void
  onSimulate: () => void
}

export function ScenarioControls({ onScenarioChange, onSimulate }: ScenarioControlsProps) {
  const [teamSize, setTeamSize] = useState([8])
  const [marketingSpend, setMarketingSpend] = useState([25000])
  const [priceIncrease, setPriceIncrease] = useState([0])
  const [isSimulating, setIsSimulating] = useState(false)
  const [isGeneratingReport, setIsGeneratingReport] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  // Calculate forecast based on current parameters
  const calculateForecast = useCallback((team: number, marketing: number, price: number): ScenarioData => {
    // Base calculations (simplified business logic)
    const baseRevenue = 200000
    const baseSalary = 50000
    const baseExpenses = 100000

    // Calculate new values
    const priceMultiplier = 1 + price / 100
    const revenue = Math.round((baseRevenue + marketing * 2.5) * priceMultiplier)
    const salaryExpenses = team * baseSalary
    const totalExpenses = Math.round(baseExpenses + salaryExpenses + marketing)
    const profit = revenue - totalExpenses
    const runway = profit > 0 ? Math.round((500000 / Math.abs(totalExpenses - revenue)) * 10) / 10 : 0

    return {
      teamSize: team,
      marketingSpend: marketing,
      priceIncrease: price,
      revenue,
      expenses: totalExpenses,
      profit,
      runway: Math.max(0, runway),
    }
  }, [])

  // Update forecast whenever sliders change
  useEffect(() => {
    const forecast = calculateForecast(teamSize[0], marketingSpend[0], priceIncrease[0])
    onScenarioChange(forecast)
  }, [teamSize, marketingSpend, priceIncrease, onScenarioChange, calculateForecast])

  const handleSimulate = async () => {
    setIsSimulating(true)

    try {
      const forecast = calculateForecast(teamSize[0], marketingSpend[0], priceIncrease[0])

      // Call backend API
      const response = await fetch("/api/scenario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamSize: teamSize[0],
          marketingSpend: marketingSpend[0],
          priceIncrease: priceIncrease[0],
        }),
      })

      if (response.ok) {
        const data = await response.json()
        onScenarioChange(data)
        onSimulate()
        setShowSuccess(true)
        setTimeout(() => setShowSuccess(false), 3000)
      }
    } catch (error) {
      console.error("Simulation error:", error)
    } finally {
      setIsSimulating(false)
    }
  }

  const handleGenerateReport = async () => {
    setIsGeneratingReport(true)

    try {
      const currentForecast = calculateForecast(teamSize[0], marketingSpend[0], priceIncrease[0])

      // Generate monthly breakdown
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
      const monthlyBreakdown = months.map((month, index) => {
        const growthFactor = 1 + index * 0.02
        const variance = 0.9 + Math.random() * 0.2
        const monthlyRevenue = Math.round((currentForecast.revenue / 12) * growthFactor * variance)
        const monthlyExpenses = Math.round((currentForecast.expenses / 12) * (1 + index * 0.01) * variance)

        return {
          month,
          revenue: monthlyRevenue,
          expenses: monthlyExpenses,
          profit: monthlyRevenue - monthlyExpenses,
        }
      })

      const reportData = {
        scenario: currentForecast,
        insights: [
          `With ${currentForecast.teamSize} team members, your annual salary costs are ₹${(currentForecast.teamSize * 50000).toLocaleString()}`,
          `Marketing spend of ₹${currentForecast.marketingSpend.toLocaleString()} is expected to generate ₹${(currentForecast.marketingSpend * 2.5).toLocaleString()} in additional revenue`,
          currentForecast.profit > 0
            ? `Your business is projected to be profitable with ₹${currentForecast.profit.toLocaleString()} annual profit`
            : `Your business needs optimization - current loss projection is ₹${Math.abs(currentForecast.profit).toLocaleString()}`,
          `Current runway projection: ${currentForecast.runway} months`,
        ],
        recommendations: [
          currentForecast.teamSize > 15
            ? "Consider optimizing team size for better cost efficiency"
            : "Team size appears optimal for current operations",
          currentForecast.marketingSpend < 10000
            ? "Consider increasing marketing spend to accelerate growth"
            : "Marketing spend is well-allocated for current scale",
          currentForecast.profit < 0
            ? "Focus on revenue optimization or strategic cost reduction"
            : "Maintain current profitable trajectory and consider scaling",
          currentForecast.runway < 6
            ? "Critical: Extend runway through cost reduction or additional funding"
            : "Runway provides adequate buffer for strategic planning",
        ],
        monthlyBreakdown,
      }

      // Generate PDF
      const pdfData = generateFinancialReport(reportData)
      const filename = `cfo-helper-report-${new Date().toISOString().split("T")[0]}.pdf`
      downloadPDF(pdfData, filename)

      // Update usage tracking
      await fetch("/api/usage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "report" }),
      })

      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 3000)
    } catch (error) {
      console.error("Report generation error:", error)
    } finally {
      setIsGeneratingReport(false)
    }
  }

  const currentForecast = calculateForecast(teamSize[0], marketingSpend[0], priceIncrease[0])

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
      <Card className="relative overflow-hidden">
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-primary/5 to-secondary/5"
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{ duration: 3, repeat: Number.POSITIVE_INFINITY, repeatDelay: 5 }}
        />

        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
            >
              <Calculator className="h-5 w-5 text-primary" />
            </motion.div>
            Scenario Planning Controls
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Adjust the parameters below to see how changes affect your financial forecast.
          </p>
        </CardHeader>

        <CardContent className="space-y-8 relative z-10">
          {/* Animated Sliders */}
          <AnimatedSlider
            label="Team Size"
            value={teamSize}
            onValueChange={setTeamSize}
            min={0}
            max={20}
            step={1}
            icon={<Users className="h-4 w-4 text-primary" />}
            formatValue={(value) => `${value} engineers`}
            delay={0.1}
          />

          <AnimatedSlider
            label="Marketing Spend"
            value={marketingSpend}
            onValueChange={setMarketingSpend}
            min={0}
            max={100000}
            step={5000}
            icon={<DollarSign className="h-4 w-4 text-primary" />}
            formatValue={(value) => `₹${value.toLocaleString()}`}
            delay={0.2}
          />

          <AnimatedSlider
            label="Product Price Increase"
            value={priceIncrease}
            onValueChange={setPriceIncrease}
            min={0}
            max={50}
            step={5}
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            formatValue={(value) => `+${value}%`}
            delay={0.3}
          />

          {/* Real-time Forecast Summary */}
          <motion.div
            className="rounded-lg bg-muted/50 p-4 space-y-3"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            whileHover={{ scale: 1.02 }}
          >
            <h4 className="font-medium text-sm">Real-time Forecast</h4>
            <motion.div className="grid grid-cols-2 gap-4 text-sm" layout>
              <motion.div layout>
                <span className="text-muted-foreground">Revenue:</span>
                <span className="ml-2 font-mono font-medium text-chart-1">
                  ₹{currentForecast.revenue.toLocaleString()}
                </span>
              </motion.div>
              <motion.div layout>
                <span className="text-muted-foreground">Expenses:</span>
                <span className="ml-2 font-mono font-medium text-chart-3">
                  ₹{currentForecast.expenses.toLocaleString()}
                </span>
              </motion.div>
              <motion.div layout>
                <span className="text-muted-foreground">Profit:</span>
                <span
                  className={`ml-2 font-mono font-medium ${currentForecast.profit >= 0 ? "text-chart-2" : "text-destructive"}`}
                >
                  ₹{currentForecast.profit.toLocaleString()}
                </span>
              </motion.div>
              <motion.div layout>
                <span className="text-muted-foreground">Runway:</span>
                <span className="ml-2 font-mono font-medium text-foreground">{currentForecast.runway} months</span>
              </motion.div>
            </motion.div>

            <motion.div
              className="pt-2 border-t border-border"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <p className="text-sm text-muted-foreground">
                With <span className="font-medium text-foreground">{teamSize[0]} engineers</span> and{" "}
                <span className="font-medium text-foreground">₹{marketingSpend[0].toLocaleString()}</span> marketing
                spend, your runway is <span className="font-medium text-chart-2">{currentForecast.runway} months</span>.
              </p>
            </motion.div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            className="flex gap-3 pt-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button onClick={handleSimulate} disabled={isSimulating} className="w-full">
                {isSimulating ? (
                  <>
                    <Zap className="mr-2 h-4 w-4 animate-spin" />
                    Simulating...
                  </>
                ) : (
                  <>
                    <Calculator className="mr-2 h-4 w-4" />
                    Simulate Scenario
                  </>
                )}
              </Button>
            </motion.div>

            <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                variant="outline"
                className="w-full bg-transparent"
                onClick={handleGenerateReport}
                disabled={isGeneratingReport}
              >
                {isGeneratingReport ? (
                  <>
                    <FileText className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    Generate Report
                  </>
                )}
              </Button>
            </motion.div>
          </motion.div>

          {/* Success Animation */}
          <AnimatePresence>
            {showSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: -20 }}
                className="absolute top-4 right-4 bg-chart-2 text-white px-4 py-2 rounded-lg shadow-lg"
              >
                <motion.div
                  initial={{ rotate: 0 }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                  className="inline-block mr-2"
                >
                  ✓
                </motion.div>
                Success!
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  )
}
