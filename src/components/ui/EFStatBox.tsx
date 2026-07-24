'use client'

import React, { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

type StatVariant = 'primary' | 'accent' | 'success' | 'warning' | 'default'

interface EFStatBoxProps {
  value: number | string
  label: string
  variant?: StatVariant
  icon?: React.ReactNode
  trend?: { value: number; isPositive: boolean }
  animated?: boolean
  className?: string
}

const variantStyles: Record<StatVariant, string> = {
  primary: 'border-l-ef-primary',
  accent: 'border-l-ef-accent',
  success: 'border-l-ef-success',
  warning: 'border-l-ef-warning',
  default: 'border-l-ef-border',
}

const iconVariantStyles: Record<StatVariant, string> = {
  primary: 'text-ef-primary',
  accent: 'text-ef-accent',
  success: 'text-ef-success',
  warning: 'text-ef-warning',
  default: 'text-ef-text-secondary',
}

export function EFStatBox({ value, label, variant = 'default', icon, trend, animated = true, className }: EFStatBoxProps) {
  const [displayValue, setDisplayValue] = useState(animated ? 0 : value)
  const numericValue = typeof value === 'number' ? value : parseFloat(value as string) || 0

  useEffect(() => {
    if (!animated || typeof value !== 'number') { setDisplayValue(value); return }
    const duration = 1000, steps = 60, increment = numericValue / steps
    let current = 0
    const timer = setInterval(() => { current += increment; if (current >= numericValue) { setDisplayValue(numericValue); clearInterval(timer) } else setDisplayValue(Math.floor(current)) }, duration / steps)
    return () => clearInterval(timer)
  }, [numericValue, animated, value])

  return (
    <motion.div initial={animated ? { opacity: 0, y: 10 } : undefined} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className={cn('relative bg-ef-surface border border-ef-border rounded-lg p-4 border-l-4 transition-all duration-200 hover:border-ef-border-hover', variantStyles[variant], className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-h2 text-ef-white font-bold">{typeof displayValue === 'number' && animated ? displayValue.toLocaleString() : displayValue}{typeof value === 'string' && value.includes('%') && '%'}</span>
            {trend && <span className={cn('text-small font-medium', trend.isPositive ? 'text-ef-success' : 'text-ef-error')}>{trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%</span>}
          </div>
          <p className="text-small text-ef-text-secondary mt-1">{label}</p>
        </div>
        {icon && <div className={cn('p-2 rounded-lg bg-ef-surface-elevated', iconVariantStyles[variant])}>{icon}</div>}
      </div>
    </motion.div>
  )
}
