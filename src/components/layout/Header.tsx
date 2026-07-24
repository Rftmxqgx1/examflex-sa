'use client'

import React from 'react'
import Link from 'next/link'
import { Bell, Search, Flame } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'

interface HeaderProps {
  title?: string
  subtitle?: string
}

export function Header({ title, subtitle }: HeaderProps) {
  const { user } = useAuthStore()

  return (
    <header className="h-16 bg-ef-surface/80 backdrop-blur-md border-b border-ef-border flex items-center justify-between px-6 sticky top-0 z-40">
      <div>
        {title && <h1 className="text-h3 text-ef-white font-semibold">{title}</h1>}
        {subtitle && <p className="text-small text-ef-text-secondary">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ef-text-secondary" />
          <input type="text" placeholder="Search subjects, papers..." className="w-64 pl-10 pr-4 py-2 bg-ef-surface-elevated border border-ef-border rounded-lg text-small text-ef-white placeholder:text-ef-text-secondary/50 focus:outline-none focus:border-ef-primary transition-colors" />
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-ef-accent/10 border border-ef-accent/30">
          <Flame className="w-4 h-4 text-ef-accent" />
          <span className="text-small font-semibold text-ef-accent">7</span>
          <span className="text-caption text-ef-text-secondary">day streak</span>
        </div>
        <button className="relative p-2 rounded-lg text-ef-text-secondary hover:text-ef-white hover:bg-ef-surface-elevated transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-ef-accent rounded-full" />
        </button>
        <Link href="/profile" className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-ef-surface-elevated transition-colors">
          <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
            <span className="text-ef-background font-semibold text-small">{user?.name?.charAt(0).toUpperCase() || 'U'}</span>
          </div>
        </Link>
      </div>
    </header>
  )
}
