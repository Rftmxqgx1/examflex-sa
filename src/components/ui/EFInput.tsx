'use client'

import React, { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface EFInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

export const EFInput = forwardRef<HTMLInputElement, EFInputProps>(
  ({ className, label, error, leftIcon, rightIcon, ...props }, ref) => (
    <div className="w-full">
      {label && <label className="block text-small text-ef-text-secondary mb-2">{label}</label>}
      <div className="relative">
        {leftIcon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-ef-text-secondary">{leftIcon}</div>}
        <input ref={ref} className={cn('w-full bg-ef-surface border border-ef-border rounded-lg px-4 py-3 text-body text-ef-white placeholder:text-ef-text-secondary/50 transition-all duration-150 focus:outline-none focus:border-ef-primary focus:shadow-glow-cyan-sm disabled:opacity-50 disabled:cursor-not-allowed', leftIcon && 'pl-10', rightIcon && 'pr-10', error && 'border-ef-error focus:border-ef-error focus:shadow-glow-orange-sm', className)} {...props} />
        {rightIcon && <div className="absolute right-3 top-1/2 -translate-y-1/2 text-ef-text-secondary">{rightIcon}</div>}
      </div>
      {error && <p className="mt-1.5 text-small text-ef-error">{error}</p>}
    </div>
  )
)
EFInput.displayName = 'EFInput'
