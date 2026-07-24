'use client'

import React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  Zap, 
  Brain, 
  Target, 
  TrendingUp, 
  BookOpen, 
  Award,
  Users,
  Globe,
  ChevronRight,
  Play
} from 'lucide-react'
import { EFButton, EFCard, EFStatBox } from '@/components/ui'

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Learning',
    description: 'Adaptive questions that match your skill level and learning pace.',
    color: 'cyan',
  },
  {
    icon: Target,
    title: 'Precision Analytics',
    description: 'Track mastery, readiness scores, and performance heatmaps.',
    color: 'cyan',
  },
  {
    icon: BookOpen,
    title: 'Past Papers',
    description: 'Access comprehensive NSC exam papers with detailed memos.',
    color: 'orange',
  },
  {
    icon: Award,
    title: 'Achievement System',
    description: 'Earn badges and climb national leaderboards.',
    color: 'orange',
  },
]

const stats = [
  { value: '50K+', label: 'Students', icon: Users },
  { value: '500+', label: 'Schools', icon: Globe },
  { value: '100K+', label: 'Questions', icon: Brain },
  { value: '95%', label: 'Pass Rate', icon: Target },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Layer 1: Background */}
      <div className="absolute inset-0 bg-gradient-radial" />
      
      {/* Layer 2: Circuit Pattern */}
      <div className="absolute inset-0 circuit-pattern opacity-30" />
      
      {/* Layer 3: Cyan Haze */}
      <div className="absolute inset-0 cyan-haze opacity-10" />

      {/* Navigation */}
      <nav className="relative z-50 px-8 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-cyan flex items-center justify-center shadow-glow-cyan">
              <Zap className="w-6 h-6 text-ef-background" />
            </div>
            <div>
              <span className="text-h3 text-ef-white font-bold">ExamFlex</span>
              <span className="text-caption text-ef-cyan block -mt-1">South Africa</span>
            </div>
          </Link>
          
          <div className="flex items-center gap-6">
            <Link href="/login" className="text-small text-ef-text-secondary hover:text-ef-white transition-colors">
              Sign In
            </Link>
            <Link href="/register">
              <EFButton variant="primary" size="sm">
                Get Started
              </EFButton>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 px-8 py-20">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-small text-ef-cyan uppercase tracking-wider mb-4">
              South Africa&apos;s Intelligent NSC Platform
            </p>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-hero text-ef-white font-bold mb-6 text-glow-cyan"
          >
            Future Ready Learning
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-h3 text-ef-text-secondary mb-8 max-w-2xl mx-auto"
          >
            Smarter Prep. Better Results.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex items-center justify-center gap-4"
          >
            <Link href="/register">
              <button className="cta-button text-base px-8 py-4">
                Start Learning Free
                <ChevronRight className="w-5 h-5 ml-2 inline" />
              </button>
            </Link>
            <button className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-ef-border text-ef-text-secondary hover:text-ef-white hover:border-ef-cyan transition-all">
              <Play className="w-5 h-5" />
              Watch Demo
            </button>
          </motion.div>
        </div>

        {/* Pedestal Glow */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-64 bg-gradient-radial from-ef-cyan-overlay to-transparent opacity-20 blur-3xl" />
      </section>

      {/* Stats Section */}
      <section className="relative z-10 px-8 py-12">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
            >
              <EFCard variant="glass" padding="md" className="text-center">
                <stat.icon className="w-6 h-6 text-ef-cyan mx-auto mb-2" />
                <p className="text-h2 text-ef-white font-bold">{stat.value}</p>
                <p className="text-small text-ef-text-secondary">{stat.label}</p>
              </EFCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 px-8 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-h1 text-ef-white font-bold mb-4"
            >
              Exam Prep Elevated
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-body text-ef-text-secondary"
            >
              Knowledge Flows. Are You Future Ready?
            </motion.p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
              >
                <EFCard
                  variant="glass"
                  padding="lg"
                  hoverable
                  glowOnHover
                  className="h-full"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        feature.color === 'cyan'
                          ? 'bg-ef-cyan/10 text-ef-cyan'
                          : 'bg-ef-orange/10 text-ef-orange'
                      }`}
                    >
                      <feature.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-h3 text-ef-white font-semibold mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-small text-ef-text-secondary">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </EFCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 px-8 py-20">
        <div className="max-w-3xl mx-auto text-center">
          <EFCard variant="glass" padding="lg" className="neon-border">
            <h2 className="text-h1 text-ef-white font-bold mb-4">
              The Ultimate Guide to Acing Your Finals
            </h2>
            <p className="text-body text-ef-text-secondary mb-8">
              Join thousands of students who are already future ready.
            </p>
            <Link href="/register">
              <button className="cta-button text-lg px-10 py-4">
                Download the App Now
              </button>
            </Link>
          </EFCard>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-8 py-8 border-t border-ef-border">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-cyan flex items-center justify-center">
              <Zap className="w-5 h-5 text-ef-background" />
            </div>
            <span className="text-small text-ef-text-secondary">
              ExamFlex-SA © 2024
            </span>
          </div>
          <p className="text-caption text-ef-text-muted">
            Powering the next generation of professionals
          </p>
        </div>
      </footer>
    </div>
  )
}
