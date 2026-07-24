'use client'

import React from 'react'
import { cn } from '@/lib/utils'

type BadgeVariant = 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'default'

interface EFNeonBadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  size?: 'sm' | 'md'
  className?: string
}

const variantStyles: Record<BadgeVariant, string> = {
  primary: 'bg-ef-primary/10 text-ef-primary border-ef-primary/30 shadow-glow-cyan-sm',
  accent: 'bg-ef-accent/10 text-ef-accent border-ef-accent/30 shadow-glow-orange-sm',
  success: 'bg-ef-success/10 text-ef-success border-ef-success/30',
  warning: 'bg-ef-warning/10 text-ef-warning border-ef-warning/30',
  error: 'bg-ef-error/10 text-ef-error border-ef-error/30',
  default: 'bg-ef-surface-elevated text-ef-text-secondary border-ef-border',
}

const sizeStyles = { sm: 'px-2 py-0.5 text-caption', md: 'px-3 py-1 text-small' }

export function EFNeonBadge({ children, variant = 'default', size = 'md', className }: EFNeonBadgeProps) {
  return <span className={cn('inline-flex items-center justify-center font-medium rounded-full border transition-all duration-150', variantStyles[variant], sizeStyles[size], className)}>{children}</span>
}
