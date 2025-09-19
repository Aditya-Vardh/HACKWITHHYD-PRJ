"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Activity, DollarSign, TrendingUp, AlertTriangle, RefreshCw } from "lucide-react"
import { useUsageTracking } from "@/hooks/use-usage-tracking"

export function UsageDashboard() {
  const { usage, billing, isLoading, error, refreshData } = useUsageTracking()

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
          <span className="ml-2 text-muted-foreground">Loading usage data...</span>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <AlertTriangle className="h-6 w-6 text-destructive" />
          <span className="ml-2 text-destructive">{error}</span>
          <Button variant="outline" size="sm" onClick={refreshData} className="ml-4 bg-transparent">
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  const scenarioUsagePercent = billing ? (billing.usageThisMonth.scenarios / billing.limits.scenarios) * 100 : 0
  const reportUsagePercent = billing ? (billing.usageThisMonth.reports / billing.limits.reports) * 100 : 0

  return (
    <div className="space-y-6">
      {/* Usage Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Usage Overview
          </CardTitle>
          <p className="text-sm text-muted-foreground">Track your CFO Helper usage and billing information</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Total Usage Stats */}
            <div className="space-y-4">
              <h4 className="font-medium text-sm">All-Time Usage</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Scenarios Generated</span>
                  <Badge variant="secondary" className="font-mono">
                    {usage.scenariosGenerated}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Reports Generated</span>
                  <Badge variant="secondary" className="font-mono">
                    {usage.reportsGenerated}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Last Updated</span>
                  <span className="text-sm font-mono">{new Date(usage.lastUpdated).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Monthly Usage Limits */}
            {billing && (
              <div className="space-y-4">
                <h4 className="font-medium text-sm">Monthly Usage ({billing.currentPlan})</h4>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Scenarios</span>
                      <span className="text-sm font-mono">
                        {billing.usageThisMonth.scenarios} / {billing.limits.scenarios}
                      </span>
                    </div>
                    <Progress value={scenarioUsagePercent} className="h-2" />
                    {scenarioUsagePercent > 80 && <p className="text-xs text-destructive mt-1">Approaching limit</p>}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Reports</span>
                      <span className="text-sm font-mono">
                        {billing.usageThisMonth.reports} / {billing.limits.reports}
                      </span>
                    </div>
                    <Progress value={reportUsagePercent} className="h-2" />
                    {reportUsagePercent > 80 && <p className="text-xs text-destructive mt-1">Approaching limit</p>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Billing Information */}
      {billing && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Billing Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Current Plan</h4>
                <Badge variant="outline" className="text-sm">
                  {billing.currentPlan}
                </Badge>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-sm">Usage Costs</h4>
                <div className="text-sm text-muted-foreground space-y-1">
                  <div>Scenarios: ₹{billing.costs.perScenario} each</div>
                  <div>Reports: ₹{billing.costs.perReport} each</div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-sm">This Month's Total</h4>
                <div className="text-2xl font-bold text-primary">₹{billing.costs.totalThisMonth.toFixed(2)}</div>
              </div>
            </div>

            <div className="mt-6 p-4 rounded-lg bg-muted/50">
              <h4 className="font-medium text-sm mb-2">Cost Breakdown</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Scenarios:</span>
                  <span className="ml-2 font-mono">
                    {billing.usageThisMonth.scenarios} × ₹{billing.costs.perScenario} = ₹
                    {(billing.usageThisMonth.scenarios * billing.costs.perScenario).toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Reports:</span>
                  <span className="ml-2 font-mono">
                    {billing.usageThisMonth.reports} × ₹{billing.costs.perReport} = ₹
                    {(billing.usageThisMonth.reports * billing.costs.perReport).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Usage Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Usage Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2">
              <div className="h-2 w-2 rounded-full bg-chart-1 mt-2"></div>
              <div>
                <span className="font-medium">Scenario Analysis:</span>
                <span className="text-muted-foreground ml-1">
                  You've generated {usage.scenariosGenerated} scenarios to date.
                  {billing && billing.usageThisMonth.scenarios > 10
                    ? " You're actively exploring different business scenarios this month."
                    : " Consider running more scenarios to optimize your business planning."}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <div className="h-2 w-2 rounded-full bg-chart-2 mt-2"></div>
              <div>
                <span className="font-medium">Report Generation:</span>
                <span className="text-muted-foreground ml-1">
                  You've created {usage.reportsGenerated} reports total.
                  {billing && billing.usageThisMonth.reports > 5
                    ? " Great documentation of your financial planning process."
                    : " Consider generating more reports to track your progress over time."}
                </span>
              </div>
            </div>

            {billing && (scenarioUsagePercent > 50 || reportUsagePercent > 50) && (
              <div className="flex items-start gap-2">
                <div className="h-2 w-2 rounded-full bg-chart-3 mt-2"></div>
                <div>
                  <span className="font-medium">Usage Alert:</span>
                  <span className="text-muted-foreground ml-1">
                    You've used over 50% of your monthly limits. Consider upgrading your plan if you need more capacity.
                  </span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
