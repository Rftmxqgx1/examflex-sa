'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { Zap } from 'lucide-react'

type BannerVariant = 'centered' | 'left-text' | 'full-visual'
type BannerSize = 'hero' | 'medium' | 'small'

interface HeroBannerProps {
  title: string
  subtitle?: string
  tagline?: string
  variant?: BannerVariant
  size?: BannerSize
  showLogo?: boolean
  showCta?: boolean
  ctaText?: string
  onCtaClick?: () => void
  className?: string
  children?: React.ReactNode
}

const sizeStyles = {
  hero: 'min-h-[600px] py-20',
  medium: 'min-h-[400px] py-16',
  small: 'min-h-[250px] py-12',
}

export function HeroBanner({
  title,
  subtitle,
  tagline,
  variant = 'centered',
  size = 'hero',
  showLogo = true,
  showCta = false,
  ctaText = 'Get Started',
  onCtaClick,
  className,
  children,
}: HeroBannerProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden',
        'bg-gradient-radial',
        'circuit-pattern',
        sizeStyles[size],
        className
      )}
    >
      {/* Layer 1: Background Haze */}
      <div className="absolute inset-0 cyan-haze opacity-30" />

      {/* Layer 2: Horizontal Energy Streaks */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-ef-cyan/30 to-transparent" />
        <div className="absolute top-2/4 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-ef-cyan/20 to-transparent" />
        <div className="absolute top-3/4 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-ef-cyan/10 to-transparent" />
      </div>

      {/* Content Container */}
      <div
        className={cn(
          'relative z-10 px-8 mx-auto max-w-6xl',
          variant === 'centered' && 'text-center',
          variant === 'left-text' && 'text-left'
        )}
      >
        {/* Logo */}
        {showLogo && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={cn(
              'inline-flex items-center gap-3 mb-6',
              variant === 'centered' && 'justify-center'
            )}
          >
            <div className="w-14 h-14 rounded-xl bg-gradient-cyan flex items-center justify-center shadow-glow-cyan-lg">
              <Zap className="w-8 h-8 text-ef-background" />
            </div>
            <div>
              <h1 className="text-h2 text-ef-white font-bold">ExamFlex</h1>
              <p className="text-caption text-ef-cyan">South Africa</p>
            </div>
          </motion.div>
        )}

        {/* Tagline */}
        {tagline && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-small text-ef-cyan uppercase tracking-wider mb-4"
          >
            {tagline}
          </motion.p>
        )}

        {/* Title */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-hero text-ef-white font-bold mb-4 text-glow-cyan"
        >
          {title}
        </motion.h2>

        {/* Subtitle */}
        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-h3 text-ef-text-secondary mb-8"
          >
            {subtitle}
          </motion.p>
        )}

        {/* CTA Button */}
        {showCta && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            onClick={onCtaClick}
            className="cta-button"
          >
            {ctaText}
          </motion.button>
        )}

        {/* Children (for custom content) */}
        {children && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            {children}
          </motion.div>
        )}
      </div>

      {/* Pedestal Glow at Bottom */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-gradient-radial from-ef-cyan-overlay to-transparent opacity-30 blur-2xl" />
    </div>
  )
}

// Platform-specific banner presets
export function YouTubeBanner() {
  return (
    <div className="w-full aspect-video max-w-[2560px] mx-auto relative overflow-hidden bg-gradient-radial circuit-pattern">
      <div className="absolute inset-0 cyan-haze opacity-20" />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
        <div className="inline-flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-cyan flex items-center justify-center shadow-glow-cyan-lg">
            <Zap className="w-9 h-9 text-ef-background" />
          </div>
          <div>
            <h1 className="text-5xl text-ef-white font-bold">ExamFlex-SA</h1>
            <p className="text-lg text-ef-cyan">Future Ready Learning</p>
          </div>
        </div>
        <p className="text-2xl text-ef-text-secondary mb-12">Smarter Prep. Better Results.</p>
        <button className="cta-button text-lg px-8 py-4">Subscribe Now</button>
      </div>
    </div>
  )
}

export function FacebookBanner() {
  return (
    <div className="w-full max-w-[820px] h-[312px] mx-auto relative overflow-hidden bg-gradient-radial circuit-pattern">
      <div className="absolute inset-0 cyan-haze opacity-20" />
      <div className="absolute inset-0 flex items-center px-16">
        <div className="flex-1">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-cyan flex items-center justify-center shadow-glow-cyan">
              <Zap className="w-7 h-7 text-ef-background" />
            </div>
            <span className="text-3xl text-ef-white font-bold">ExamFlex-SA</span>
          </div>
          <p className="text-xl text-ef-cyan">Smarter Prep. Better Results.</p>
        </div>
        <div className="w-48 h-48 rounded-full bg-ef-surface border-2 border-ef-cyan shadow-glow-cyan-lg flex items-center justify-center">
          <Zap className="w-20 h-20 text-ef-cyan" />
        </div>
      </div>
    </div>
  )
}

export function TwitterBanner() {
  return (
    <div className="w-full max-w-[1500px] h-[500px] mx-auto relative overflow-hidden bg-gradient-radial">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-5xl text-ef-white font-bold mb-2">
            ExamFlex-SA
          </h1>
          <p className="text-2xl text-ef-cyan">Future Ready Learning</p>
        </div>
      </div>
      {/* Motion streaks */}
      <div className="absolute left-0 top-1/3 w-full h-[2px] bg-gradient-to-r from-transparent via-ef-cyan/50 to-transparent" />
      <div className="absolute left-0 top-2/3 w-full h-[2px] bg-gradient-to-r from-transparent via-ef-orange/50 to-transparent" />
    </div>
  )
}
