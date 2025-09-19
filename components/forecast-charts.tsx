"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { TrendingUp, BarChart3, PieChartIcon } from "lucide-react"
import { motion } from "framer-motion"

interface ScenarioData {
  teamSize: number
  marketingSpend: number
  priceIncrease: number
  revenue: number
  expenses: number
  profit: number
  runway: number
}

interface ForecastChartsProps {
  scenario: ScenarioData
}

export function ForecastCharts({ scenario }: ForecastChartsProps) {
  const safeScenario = {
    teamSize: scenario?.teamSize || 5,
    marketingSpend: scenario?.marketingSpend || 50000,
    priceIncrease: scenario?.priceIncrease || 0,
    revenue: scenario?.revenue || 1200000,
    expenses: scenario?.expenses || 800000,
    profit: scenario?.profit || 400000,
    runway: scenario?.runway || 12,
  }

  // Generate 12-month forecast data
  const generateMonthlyData = () => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    const baseRevenue = safeScenario.revenue / 12
    const baseExpenses = safeScenario.expenses / 12

    return months.map((month, index) => {
      // Add some realistic variance and growth
      const growthFactor = 1 + index * 0.02 // 2% monthly growth
      const variance = 0.9 + Math.random() * 0.2 // ±10% variance

      const monthlyRevenue = Math.round(baseRevenue * growthFactor * variance)
      const monthlyExpenses = Math.round(baseExpenses * (1 + index * 0.01) * variance)
      const monthlyProfit = monthlyRevenue - monthlyExpenses

      return {
        month,
        revenue: monthlyRevenue,
        expenses: monthlyExpenses,
        profit: monthlyProfit,
        cumulativeProfit: index === 0 ? monthlyProfit : monthlyProfit * (index + 1),
      }
    })
  }

  const monthlyData = generateMonthlyData()

  // Expense breakdown data
  const expenseBreakdown = [
    { name: "Salaries", value: safeScenario.teamSize * 50000, color: "hsl(var(--chart-1))" },
    { name: "Marketing", value: safeScenario.marketingSpend, color: "hsl(var(--chart-2))" },
    { name: "Operations", value: 100000, color: "hsl(var(--chart-3))" },
    { name: "Infrastructure", value: 35000, color: "hsl(var(--chart-4))" },
  ]

  const formatCurrency = (value: number | undefined | null) => {
    const safeValue = value || 0
    return safeValue.toLocaleString()
  }

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <motion.div
          className="rounded-lg border bg-background p-3 shadow-md"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.name}: ₹{formatCurrency(entry.value)}
            </p>
          ))}
        </motion.div>
      )
    }
    return null
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}>
              <TrendingUp className="h-5 w-5 text-primary" />
            </motion.div>
            Financial Forecast Visualization
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Interactive charts showing your projected financial performance over the next 12 months.
          </p>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="trend" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="trend" className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Trend Analysis
              </TabsTrigger>
              <TabsTrigger value="comparison" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Monthly Comparison
              </TabsTrigger>
              <TabsTrigger value="breakdown" className="flex items-center gap-2">
                <PieChartIcon className="h-4 w-4" />
                Expense Breakdown
              </TabsTrigger>
            </TabsList>

            <TabsContent value="trend" className="space-y-4">
              <motion.div
                className="h-80"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs fill-muted-foreground" />
                    <YAxis
                      className="text-xs fill-muted-foreground"
                      tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(var(--chart-1))"
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--chart-1))", strokeWidth: 2, r: 4 }}
                      name="Revenue"
                    />
                    <Line
                      type="monotone"
                      dataKey="expenses"
                      stroke="hsl(var(--chart-3))"
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--chart-3))", strokeWidth: 2, r: 4 }}
                      name="Expenses"
                    />
                    <Line
                      type="monotone"
                      dataKey="profit"
                      stroke="hsl(var(--chart-2))"
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--chart-2))", strokeWidth: 2, r: 4 }}
                      name="Profit"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </motion.div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                {[
                  { label: "Revenue Trend", color: "bg-chart-1" },
                  { label: "Expense Trend", color: "bg-chart-3" },
                  { label: "Profit Trend", color: "bg-chart-2" },
                ].map((item, index) => (
                  <motion.div
                    key={item.label}
                    className="flex items-center gap-2"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                  >
                    <div className={`h-3 w-3 rounded-full ${item.color}`}></div>
                    <span>{item.label}</span>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="comparison" className="space-y-4">
              <motion.div
                className="h-80"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs fill-muted-foreground" />
                    <YAxis
                      className="text-xs fill-muted-foreground"
                      tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="revenue" fill="hsl(var(--chart-1))" name="Revenue" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="expenses" fill="hsl(var(--chart-3))" name="Expenses" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>
              <motion.div
                className="rounded-lg bg-muted/50 p-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <h4 className="font-medium text-sm mb-2">Key Insights</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Average monthly revenue: ₹{formatCurrency(Math.round(safeScenario.revenue / 12))}</li>
                  <li>• Average monthly expenses: ₹{formatCurrency(Math.round(safeScenario.expenses / 12))}</li>
                  <li>• Projected annual profit: ₹{formatCurrency(safeScenario.profit)}</li>
                  <li>• Break-even point: {safeScenario.profit > 0 ? "Already profitable" : "Needs optimization"}</li>
                </ul>
              </motion.div>
            </TabsContent>

            <TabsContent value="breakdown" className="space-y-4">
              <motion.div
                className="h-80"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {expenseBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [`₹${formatCurrency(value)}`, "Amount"]} />
                  </PieChart>
                </ResponsiveContainer>
              </motion.div>
              <div className="grid grid-cols-2 gap-4">
                {expenseBreakdown.map((item, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                      <span className="text-sm font-medium">{item.name}</span>
                    </div>
                    <span className="text-sm font-mono">₹{formatCurrency(item.value)}</span>
                  </motion.div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </motion.div>
  )
}
