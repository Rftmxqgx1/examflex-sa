'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Zap, Mail, Lock, Eye, EyeOff, AlertCircle, User, GraduationCap } from 'lucide-react'
import { motion } from 'framer-motion'
import { EFButton, EFInput, EFCard } from '@/components/ui'
import { useAuthStore } from '@/store/authStore'

export default function RegisterPage() {
  const router = useRouter()
  const { register, isLoading, error, clearError } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'student' as 'student' | 'teacher' })
  const [validationError, setValidationError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); clearError(); setValidationError('')
    if (formData.password !== formData.confirmPassword) { setValidationError('Passwords do not match'); return }
    if (formData.password.length < 8) { setValidationError('Password must be at least 8 characters'); return }
    try { await register({ name: formData.name, email: formData.email, password: formData.password, role: formData.role }); router.push('/home') } catch {}
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 circuit-pattern">
      <div className="absolute inset-0 bg-gradient-radial pointer-events-none" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow-cyan">
              <Zap className="w-7 h-7 text-ef-background" />
            </div>
          </Link>
          <h1 className="text-h1 text-ef-white font-bold">ExamFlex-SA</h1>
          <p className="text-body text-ef-text-secondary mt-2">Future Ready Learning</p>
        </div>
        <EFCard variant="glass" padding="lg" className="neon-border">
          <h2 className="text-h2 text-ef-white font-semibold mb-6">Create Account</h2>
          {(error || validationError) && (
            <div className="mb-4 p-3 rounded-lg bg-ef-error/10 border border-ef-error/30 flex items-center gap-2 text-ef-error">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <p className="text-small">{error || validationError}</p>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button type="button" onClick={() => setFormData({ ...formData, role: 'student' })} className={`p-3 rounded-lg border text-small font-medium transition-all ${formData.role === 'student' ? 'bg-ef-primary/10 border-ef-primary text-ef-primary' : 'bg-ef-surface border-ef-border text-ef-text-secondary hover:border-ef-border-hover'}`}><GraduationCap className="w-5 h-5 mx-auto mb-1" />Student</button>
              <button type="button" onClick={() => setFormData({ ...formData, role: 'teacher' })} className={`p-3 rounded-lg border text-small font-medium transition-all ${formData.role === 'teacher' ? 'bg-ef-primary/10 border-ef-primary text-ef-primary' : 'bg-ef-surface border-ef-border text-ef-text-secondary hover:border-ef-border-hover'}`}><User className="w-5 h-5 mx-auto mb-1" />Teacher</button>
            </div>
            <EFInput type="text" label="Full Name" placeholder="John Doe" leftIcon={<User className="w-4 h-4" />} value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            <EFInput type="email" label="Email" placeholder="your@email.com" leftIcon={<Mail className="w-4 h-4" />} value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
            <div className="relative">
              <EFInput type={showPassword ? 'text' : 'password'} label="Password" placeholder="Create a password" leftIcon={<Lock className="w-4 h-4" />} value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-[38px] text-ef-text-secondary hover:text-ef-white transition-colors">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
            </div>
            <EFInput type={showPassword ? 'text' : 'password'} label="Confirm Password" placeholder="Confirm your password" leftIcon={<Lock className="w-4 h-4" />} value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} required />
            <EFButton type="submit" variant="primary" size="lg" isLoading={isLoading} className="w-full">Create Account</EFButton>
          </form>
          <p className="mt-6 text-center text-small text-ef-text-secondary">Already have an account? <Link href="/login" className="text-ef-primary hover:underline font-medium">Sign in</Link></p>
        </EFCard>
      </motion.div>
    </div>
  )
}
