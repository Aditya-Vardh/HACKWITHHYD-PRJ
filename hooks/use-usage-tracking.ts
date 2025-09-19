"use client"

import { useState, useEffect, useCallback } from "react"

interface UsageData {
  scenariosGenerated: number
  reportsGenerated: number
  lastUpdated: string
}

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

export function useUsageTracking() {
  const [usage, setUsage] = useState<UsageData>({
    scenariosGenerated: 0,
    reportsGenerated: 0,
    lastUpdated: new Date().toISOString(),
  })

  const [billing, setBilling] = useState<BillingData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch initial usage data
  const fetchUsage = useCallback(async () => {
    try {
      const response = await fetch("/api/usage")
      if (response.ok) {
        const data = await response.json()
        setUsage(data)
      }
    } catch (err) {
      setError("Failed to fetch usage data")
      console.error("Usage fetch error:", err)
    }
  }, [])

  // Fetch billing data
  const fetchBilling = useCallback(async () => {
    try {
      const response = await fetch("/api/billing")
      if (response.ok) {
        const data = await response.json()
        setBilling(data)
      }
    } catch (err) {
      setError("Failed to fetch billing data")
      console.error("Billing fetch error:", err)
    }
  }, [])

  // Track scenario generation
  const trackScenario = useCallback(async () => {
    try {
      const response = await fetch("/api/usage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "scenario" }),
      })

      if (response.ok) {
        const data = await response.json()
        setUsage(data)

        // Update billing
        await fetch("/api/billing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "scenario" }),
        })

        // Refresh billing data
        const billingResponse = await fetch("/api/billing")
        if (billingResponse.ok) {
          const billingData = await billingResponse.json()
          setBilling(billingData)
        }
      }
    } catch (err) {
      console.error("Scenario tracking error:", err)
    }
  }, [])

  // Track report generation
  const trackReport = useCallback(async () => {
    try {
      const response = await fetch("/api/usage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "report" }),
      })

      if (response.ok) {
        const data = await response.json()
        setUsage(data)

        // Update billing
        await fetch("/api/billing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "report" }),
        })

        // Refresh billing data
        const billingResponse = await fetch("/api/billing")
        if (billingResponse.ok) {
          const billingData = await billingResponse.json()
          setBilling(billingData)
        }
      }
    } catch (err) {
      console.error("Report tracking error:", err)
    }
  }, [])

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setIsLoading(true)
      await Promise.all([fetchUsage(), fetchBilling()])
      setIsLoading(false)
    }

    initializeData()
  }, [fetchUsage, fetchBilling])

  return {
    usage,
    billing,
    isLoading,
    error,
    trackScenario,
    trackReport,
    refreshData: () => Promise.all([fetchUsage(), fetchBilling()]),
  }
}
