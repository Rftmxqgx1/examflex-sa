'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Zap, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { EFButton, EFInput, EFCard } from '@/components/ui'
import { useAuthStore } from '@/store/authStore'

export default function LoginPage() {
  const router = useRouter()
  const { login, isLoading, error, clearError } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({ email: '', password: '' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    try { await login(formData.email, formData.password); router.push('/home') } catch {}
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Layer 1: Background Gradient */}
      <div className="absolute inset-0 bg-gradient-radial" />
      
      {/* Layer 2: Circuit Pattern */}
      <div className="absolute inset-0 circuit-pattern opacity-50" />
      
      {/* Layer 3: Cyan Haze Overlay */}
      <div className="absolute inset-0 cyan-haze opacity-20" />
      
      {/* Layer 4: Horizontal Energy Lines */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-ef-cyan/30 to-transparent" />
        <div className="absolute top-2/4 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-ef-cyan/20 to-transparent" />
        <div className="absolute top-3/4 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-ef-cyan/10 to-transparent" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md z-10"
      >
        {/* Brand Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 mb-4 group">
            <div className="w-14 h-14 rounded-xl bg-gradient-cyan flex items-center justify-center shadow-glow-cyan-lg group-hover:shadow-glow-cyan-intense transition-shadow duration-300">
              <Zap className="w-8 h-8 text-ef-background" />
            </div>
          </Link>
          <h1 className="text-hero text-ef-white font-bold text-glow-cyan">
            ExamFlex-SA
          </h1>
          <p className="text-body text-ef-cyan mt-2 uppercase tracking-wider">
            Future Ready Learning
          </p>
        </div>

        {/* Login Card */}
        <EFCard variant="glass" padding="lg" className="neon-border">
          <h2 className="text-h2 text-ef-white font-semibold mb-2">Welcome Back</h2>
          <p className="text-small text-ef-text-secondary mb-6">
            Smarter Prep. Better Results.
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-ef-error/10 border border-ef-error/30 flex items-center gap-2 text-ef-error">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <p className="text-small">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <EFInput
              type="email"
              label="Email Address"
              placeholder="your@email.com"
              leftIcon={<Mail className="w-4 h-4" />}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
            
            <div className="relative">
              <EFInput
                type={showPassword ? 'text' : 'password'}
                label="Password"
                placeholder="Enter your password"
                leftIcon={<Lock className="w-4 h-4" />}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[38px] text-ef-text-secondary hover:text-ef-cyan transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-ef-border bg-ef-surface text-ef-cyan focus:ring-ef-cyan focus:ring-offset-0"
                />
                <span className="text-small text-ef-text-secondary">Remember me</span>
              </label>
              <Link href="/forgot-password" className="text-small text-ef-cyan hover:underline">
                Forgot password?
              </Link>
            </div>

            <EFButton
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full"
            >
              Sign In
            </EFButton>
          </form>

          <div className="mt-6 pt-6 border-t border-ef-border">
            <p className="text-center text-small text-ef-text-secondary">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-ef-cyan hover:underline font-medium">
                Sign up
              </Link>
            </p>
          </div>
        </EFCard>

        {/* Footer Tagline */}
        <p className="text-center text-caption text-ef-text-muted mt-6">
          Powering the next generation of professionals
        </p>
      </motion.div>

      {/* Pedestal Glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-gradient-radial from-ef-cyan-overlay to-transparent opacity-20 blur-3xl" />
    </div>
  )
}
