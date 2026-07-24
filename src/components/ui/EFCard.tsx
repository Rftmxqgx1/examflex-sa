'use client'

import React from 'react'
import { cn } from '@/lib/utils'

type CardVariant = 'default' | 'elevated' | 'glass'
type CardPadding = 'none' | 'sm' | 'md' | 'lg'

interface EFCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
  padding?: CardPadding
  hoverable?: boolean
  glowOnHover?: boolean
}

const variantStyles: Record<CardVariant, string> = {
  default: 'bg-ef-surface border border-ef-border',
  elevated: 'bg-ef-surface-elevated border border-ef-border shadow-card',
  glass: 'bg-ef-surface/80 backdrop-blur-md border border-ef-border/50',
}

const paddingStyles: Record<CardPadding, string> = { none: '', sm: 'p-4', md: 'p-6', lg: 'p-8' }

export const EFCard = React.forwardRef<HTMLDivElement, EFCardProps>(
  ({ className, variant = 'default', padding = 'md', hoverable = false, glowOnHover = false, children, ...props }, ref) => (
    <div ref={ref} className={cn('rounded-xl transition-all duration-200', variantStyles[variant], paddingStyles[padding], hoverable && 'cursor-pointer', glowOnHover && 'hover:border-ef-border-hover hover:shadow-card-hover', className)} {...props}>
      {children}
    </div>
  )
)
EFCard.displayName = 'EFCard'

interface EFCardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  subtitle?: string
  icon?: React.ReactNode
  action?: React.ReactNode
}

export function EFCardHeader({ className, title, subtitle, icon, action, ...props }: EFCardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between mb-4', className)} {...props}>
      <div className="flex items-center gap-3">
        {icon && <div className="text-ef-primary">{icon}</div>}
        <div>
          <h3 className="text-h3 text-ef-white font-semibold">{title}</h3>
          {subtitle && <p className="text-small text-ef-text-secondary mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

export function EFCardContent({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('', className)} {...props}>{children}</div>
}

export function EFCardFooter({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mt-4 pt-4 border-t border-ef-border', className)} {...props}>{children}</div>
}
