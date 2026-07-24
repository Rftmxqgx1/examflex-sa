'use client'

import React, { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

interface EFProgressRingProps {
  value: number
  size?: 'sm' | 'md' | 'lg'
  variant?: 'primary' | 'accent' | 'success'
  showLabel?: boolean
  label?: string
  animated?: boolean
  className?: string
}

const sizeConfig = {
  sm: { width: 60, strokeWidth: 4, fontSize: 'text-small' },
  md: { width: 100, strokeWidth: 6, fontSize: 'text-h3' },
  lg: { width: 140, strokeWidth: 8, fontSize: 'text-h1' },
}

const variantColors = { primary: '#00E5FF', accent: '#FF9100', success: '#00E676' }

export function EFProgressRing({ value, size = 'md', variant = 'primary', showLabel = true, label, animated = true, className }: EFProgressRingProps) {
  const [displayValue, setDisplayValue] = useState(animated ? 0 : value)
  const config = sizeConfig[size]
  const radius = (config.width - config.strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (displayValue / 100) * circumference

  useEffect(() => {
    if (!animated) { setDisplayValue(value); return }
    const duration = 1000, steps = 60, increment = value / steps
    let current = 0
    const timer = setInterval(() => { current += increment; if (current >= value) { setDisplayValue(value); clearInterval(timer) } else setDisplayValue(Math.floor(current)) }, duration / steps)
    return () => clearInterval(timer)
  }, [value, animated])

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg width={config.width} height={config.width} className="transform -rotate-90">
        <circle cx={config.width / 2} cy={config.width / 2} r={radius} stroke="rgba(0, 229, 255, 0.1)" strokeWidth={config.strokeWidth} fill="none" />
        <motion.circle cx={config.width / 2} cy={config.width / 2} r={radius} stroke={variantColors[variant]} strokeWidth={config.strokeWidth} fill="none" strokeLinecap="round" strokeDasharray={circumference} initial={{ strokeDashoffset: circumference }} animate={{ strokeDashoffset: offset }} transition={{ duration: animated ? 1 : 0, ease: 'easeOut' }} style={{ filter: `drop-shadow(0 0 6px ${variantColors[variant]})` }} />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn('font-bold text-ef-white', config.fontSize)}>{displayValue}%</span>
          {label && <span className="text-caption text-ef-text-secondary mt-1">{label}</span>}
        </div>
      )}
    </div>
  )
}
