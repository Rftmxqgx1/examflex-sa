'use client'

import React from 'react'
import { cn } from '@/lib/utils'

type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'outline'
type ButtonSize = 'sm' | 'md' | 'lg'

interface EFButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-transparent border-2 border-ef-primary text-ef-primary hover:bg-ef-primary/10 hover:shadow-glow-cyan-sm active:shadow-glow-cyan',
  secondary: 'bg-ef-surface border border-ef-border text-ef-text-primary hover:border-ef-border-hover hover:bg-ef-surface-elevated',
  accent: 'bg-transparent border-2 border-ef-accent text-ef-accent hover:bg-ef-accent/10 hover:shadow-glow-orange-sm active:shadow-glow-orange',
  ghost: 'bg-transparent border-none text-ef-text-secondary hover:text-ef-primary hover:bg-ef-surface',
  outline: 'bg-transparent border border-ef-border text-ef-text-primary hover:border-ef-primary hover:text-ef-primary',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-small gap-1.5',
  md: 'px-5 py-2.5 text-body gap-2',
  lg: 'px-7 py-3.5 text-body gap-2.5',
}

export const EFButton = React.forwardRef<HTMLButtonElement, EFButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, leftIcon, rightIcon, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'relative inline-flex items-center justify-center font-montserrat font-semibold rounded-xl transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-ef-primary/50',
        variantStyles[variant], sizeStyles[size], className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
          Loading...
        </span>
      ) : (
        <>{leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}{children}{rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}</>
      )}
    </button>
  )
)
EFButton.displayName = 'EFButton'
