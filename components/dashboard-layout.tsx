"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calculator, TrendingUp, FileText, Activity, DollarSign, Users, Target, BarChart3 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { ScenarioControls } from "./scenario-controls"
import { ForecastCharts } from "./forecast-charts"
import { UsageDashboard } from "./usage-dashboard"
import { AnimatedMetricCard } from "./animated-card"
import { useUsageTracking } from "@/hooks/use-usage-tracking"

interface ScenarioData {
  teamSize: number
  marketingSpend: number
  priceIncrease: number
  revenue: number
  expenses: number
  profit: number
  runway: number
}

export function DashboardLayout() {
  const [activeTab, setActiveTab] = useState<"home" | "scenarios" | "reports" | "usage">("home")
  const [currentScenario, setCurrentScenario] = useState<ScenarioData>({
    teamSize: 8,
    marketingSpend: 25000,
    priceIncrease: 0,
    revenue: 240000,
    expenses: 185000,
    profit: 55000,
    runway: 12.5,
  })

  const { usage, trackScenario } = useUsageTracking()

  const handleScenarioChange = useCallback((data: ScenarioData) => {
    setCurrentScenario(data)
  }, [])

  const handleSimulate = useCallback(() => {
    trackScenario()
  }, [trackScenario])

  const formatCurrency = (value: number | undefined): string => {
    return `₹${(value || 0).toLocaleString()}`
  }

  const formatNumber = (value: number | undefined): string => {
    return (value || 0).toLocaleString()
  }

  const safeScenario = {
    teamSize: currentScenario?.teamSize || 0,
    marketingSpend: currentScenario?.marketingSpend || 0,
    priceIncrease: currentScenario?.priceIncrease || 0,
    revenue: currentScenario?.revenue || 0,
    expenses: currentScenario?.expenses || 0,
    profit: currentScenario?.profit || 0,
    runway: currentScenario?.runway || 0,
  }

  const tabVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <motion.nav
        className="border-b border-border bg-card"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center space-x-8">
            <motion.div
              className="flex items-center space-x-3"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
            >
              <motion.div
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary"
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 4, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
              >
                <Calculator className="h-5 w-5 text-primary-foreground" />
              </motion.div>
              <h1 className="text-xl font-bold text-foreground">CFO Helper</h1>
            </motion.div>

            <div className="flex items-center space-x-6">
              {[
                { key: "home", label: "Home" },
                { key: "scenarios", label: "Scenarios" },
                { key: "reports", label: "Reports" },
                { key: "usage", label: "Usage" },
              ].map((tab, index) => (
                <motion.div
                  key={tab.key}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Button
                    variant="ghost"
                    className={
                      activeTab === tab.key
                        ? "text-primary font-medium relative"
                        : "text-muted-foreground hover:text-foreground"
                    }
                    onClick={() => setActiveTab(tab.key as any)}
                  >
                    {tab.label}
                    {activeTab === tab.key && (
                      <motion.div
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                        layoutId="activeTab"
                        transition={{ duration: 0.3 }}
                      />
                    )}
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>

          <motion.div
            className="flex items-center space-x-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <motion.div
              key={usage.scenariosGenerated}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Badge variant="secondary" className="px-3 py-1 transition-all duration-300">
                <Activity className="mr-1 h-3 w-3" />
                {usage.scenariosGenerated} scenarios tested
              </Badge>
            </motion.div>
          </motion.div>
        </div>
      </motion.nav>

      <div className="flex">
        {/* Left Sidebar */}
        <motion.aside
          className="w-64 border-r border-sidebar-border bg-sidebar p-6"
          initial={{ x: -100 }}
          animate={{ x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="space-y-6">
            <div>
              <h3 className="mb-3 text-sm font-medium text-sidebar-foreground">Quick Actions</h3>
              <div className="space-y-2">
                {[
                  { key: "scenarios", icon: TrendingUp, label: "New Forecast" },
                  { key: "reports", icon: FileText, label: "Generate Report" },
                  { key: "usage", icon: BarChart3, label: "View Analytics" },
                ].map((action, index) => (
                  <motion.div
                    key={action.key}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                    whileHover={{ x: 5 }}
                  >
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      onClick={() => setActiveTab(action.key as any)}
                    >
                      <action.icon className="mr-2 h-4 w-4" />
                      {action.label}
                    </Button>
                  </motion.div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-medium text-sidebar-foreground">Current Metrics</h3>
              <div className="space-y-3">
                {[
                  {
                    label: "Monthly Expenses",
                    value: formatCurrency(Math.round(safeScenario.expenses / 12)),
                    icon: DollarSign,
                  },
                  {
                    label: "Team Size",
                    value: `${safeScenario.teamSize} people`,
                    icon: Users,
                  },
                  {
                    label: "Runway",
                    value: `${safeScenario.runway.toFixed(1)} months`,
                    icon: Target,
                  },
                ].map((metric, index) => (
                  <motion.div
                    key={metric.label}
                    className="rounded-lg bg-sidebar-accent/10 p-3 transition-all duration-300"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-sidebar-foreground">{metric.label}</span>
                      <metric.icon className="h-4 w-4 text-sidebar-primary" />
                    </div>
                    <p className="text-lg font-semibold text-sidebar-foreground">{metric.value}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <AnimatePresence mode="wait">
            {activeTab === "home" && (
              <motion.div
                key="home"
                variants={tabVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                transition={{ duration: 0.3 }}
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-foreground mb-2">Financial Forecast Dashboard</h2>
                  <p className="text-muted-foreground">
                    Adjust parameters below to simulate different business scenarios and see their impact on your
                    runway.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <AnimatedMetricCard
                    title="Projected Revenue"
                    value={formatCurrency(safeScenario.revenue)}
                    subtitle={
                      safeScenario.priceIncrease > 0 ? `+${safeScenario.priceIncrease}% price increase` : "Base pricing"
                    }
                    icon={<TrendingUp className="h-4 w-4 text-chart-1" />}
                    delay={0.1}
                    trend="up"
                  />

                  <AnimatedMetricCard
                    title="Total Expenses"
                    value={formatCurrency(safeScenario.expenses)}
                    subtitle={`${safeScenario.teamSize} engineers + ${formatCurrency(safeScenario.marketingSpend)} marketing`}
                    icon={<DollarSign className="h-4 w-4 text-chart-3" />}
                    delay={0.2}
                    trend="neutral"
                  />

                  <AnimatedMetricCard
                    title="Net Profit"
                    value={formatCurrency(safeScenario.profit)}
                    subtitle={`${safeScenario.runway.toFixed(1)} months runway`}
                    icon={<Target className="h-4 w-4 text-chart-2" />}
                    delay={0.3}
                    trend={safeScenario.profit >= 0 ? "up" : "down"}
                  />
                </div>

                <motion.div
                  className="mb-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                >
                  <ScenarioControls onScenarioChange={handleScenarioChange} onSimulate={handleSimulate} />
                </motion.div>

                <motion.div
                  className="mb-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                >
                  <ForecastCharts scenario={safeScenario} />
                </motion.div>
              </motion.div>
            )}

            {activeTab === "scenarios" && (
              <motion.div
                key="scenarios"
                variants={tabVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                transition={{ duration: 0.3 }}
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-foreground mb-2">Scenario Planning</h2>
                  <p className="text-muted-foreground">
                    Create and analyze different business scenarios to optimize your financial strategy.
                  </p>
                </div>
                <ScenarioControls onScenarioChange={handleScenarioChange} onSimulate={handleSimulate} />
              </motion.div>
            )}

            {activeTab === "reports" && (
              <motion.div
                key="reports"
                variants={tabVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                transition={{ duration: 0.3 }}
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-foreground mb-2">Financial Reports</h2>
                  <p className="text-muted-foreground">
                    Generate comprehensive financial reports based on your scenario analysis.
                  </p>
                </div>
                <ForecastCharts scenario={safeScenario} />
              </motion.div>
            )}

            {activeTab === "usage" && (
              <motion.div
                key="usage"
                variants={tabVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                transition={{ duration: 0.3 }}
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-foreground mb-2">Usage & Billing</h2>
                  <p className="text-muted-foreground">Monitor your CFO Helper usage and track billing information.</p>
                </div>
                <UsageDashboard />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
