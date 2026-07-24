'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Brain, FileText, BarChart3, School, User, LogOut, Settings, Zap } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'

const navItems = [
  { href: '/home', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/quiz', icon: Brain, label: 'Quiz' },
  { href: '/papers', icon: FileText, label: 'Papers' },
  { href: '/analytics', icon: BarChart3, label: 'Analytics' },
  { href: '/schools', icon: School, label: 'Schools' },
  { href: '/profile', icon: User, label: 'Profile' },
]

export function Sidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuthStore()

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-ef-surface border-r border-ef-border flex flex-col">
      <div className="p-6 border-b border-ef-border">
        <Link href="/home" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow-cyan">
            <Zap className="w-6 h-6 text-ef-background" />
          </div>
          <div>
            <h1 className="text-h3 text-ef-white font-bold">ExamFlex</h1>
            <p className="text-caption text-ef-primary">South Africa</p>
          </div>
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link key={item.href} href={item.href} className={cn('flex items-center gap-3 px-4 py-3 rounded-lg text-small font-medium transition-all duration-150', isActive ? 'bg-ef-primary/10 text-ef-primary border border-ef-primary/30 shadow-glow-cyan-sm' : 'text-ef-text-secondary hover:text-ef-white hover:bg-ef-surface-elevated')}>
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t border-ef-border">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-ef-surface-elevated mb-3">
          <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
            <span className="text-ef-background font-semibold text-small">{user?.name?.charAt(0).toUpperCase() || 'U'}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-small text-ef-white font-medium truncate">{user?.name || 'User'}</p>
            <p className="text-caption text-ef-text-secondary truncate">{user?.role || 'Student'}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/settings" className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-small text-ef-text-secondary hover:text-ef-white hover:bg-ef-surface-elevated transition-colors">
            <Settings className="w-4 h-4" />
            Settings
          </Link>
          <button onClick={logout} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-small text-ef-error hover:bg-ef-error/10 transition-colors">
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </aside>
  )
}
