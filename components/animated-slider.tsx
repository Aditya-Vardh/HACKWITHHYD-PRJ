"use client"

import { motion } from "framer-motion"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import type { ReactNode } from "react"

interface AnimatedSliderProps {
  label: string
  value: number[]
  onValueChange: (value: number[]) => void
  min: number
  max: number
  step: number
  icon: ReactNode
  formatValue: (value: number) => string
  delay?: number
}

export function AnimatedSlider({
  label,
  value,
  onValueChange,
  min,
  max,
  step,
  icon,
  formatValue,
  delay = 0,
}: AnimatedSliderProps) {
  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay }}
    >
      <div className="flex items-center justify-between">
        <motion.div className="flex items-center gap-2" whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, repeatDelay: 3 }}
          >
            {icon}
          </motion.div>
          <label className="text-sm font-medium">{label}</label>
        </motion.div>
        <motion.div
          key={value[0]}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Badge variant="secondary" className="font-mono">
            {formatValue(value[0])}
          </Badge>
        </motion.div>
      </div>

      <motion.div whileHover={{ scale: 1.01 }} transition={{ duration: 0.2 }}>
        <Slider value={value} onValueChange={onValueChange} max={max} min={min} step={step} className="w-full" />
      </motion.div>

      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{formatValue(min)}</span>
        <span>{formatValue(max)}</span>
      </div>
    </motion.div>
  )
}
