"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { ReactNode } from "react"
import { AnimatedCounter } from "@/components/animated-counter" // Import AnimatedCounter

interface AnimatedCardProps {
  children: ReactNode
  delay?: number
  className?: string
}

export function AnimatedCard({ children, delay = 0, className = "" }: AnimatedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.5,
        delay,
        type: "spring",
        stiffness: 100,
        damping: 15,
      }}
      whileHover={{
        scale: 1.02,
        transition: { duration: 0.2 },
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

interface AnimatedMetricCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: ReactNode
  delay?: number
  trend?: "up" | "down" | "neutral"
}

export function AnimatedMetricCard({
  title,
  value,
  subtitle,
  icon,
  delay = 0,
  trend = "neutral",
}: AnimatedMetricCardProps) {
  const trendColors = {
    up: "text-chart-2",
    down: "text-destructive",
    neutral: "text-foreground",
  }

  return (
    <AnimatedCard delay={delay}>
      <Card className="transition-all duration-300 hover:shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <motion.div
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{ duration: 2, delay: delay + 0.5 }}
          >
            {icon}
          </motion.div>
        </CardHeader>
        <CardContent>
          <motion.div
            className={`text-2xl font-bold transition-all duration-300 ${trendColors[trend]}`}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: delay + 0.2 }}
          >
            {typeof value === "number" ? <AnimatedCounter value={value} prefix="₹" /> : value}
          </motion.div>
          {subtitle && (
            <motion.p
              className="text-xs text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: delay + 0.4 }}
            >
              {subtitle}
            </motion.p>
          )}
        </CardContent>
      </Card>
    </AnimatedCard>
  )
}
