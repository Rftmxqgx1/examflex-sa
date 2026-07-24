'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { Trophy, Medal, Award } from 'lucide-react'

interface EFLeaderboardTileProps {
  rank: number
  name: string
  score: number
  streak?: number
  avatar?: string
  schoolName?: string
  className?: string
}

const rankConfig: Record<number, { icon: React.ReactNode; bg: string; glow: string }> = {
  1: { icon: <Trophy className="w-5 h-5" />, bg: 'bg-yellow-500/20', glow: 'shadow-[0_0_15px_rgba(234,179,8,0.5)]' },
  2: { icon: <Medal className="w-5 h-5" />, bg: 'bg-gray-400/20', glow: 'shadow-[0_0_15px_rgba(156,163,175,0.5)]' },
  3: { icon: <Award className="w-5 h-5" />, bg: 'bg-amber-700/20', glow: 'shadow-[0_0_15px_rgba(180,83,9,0.5)]' },
}

export function EFLeaderboardTile({ rank, name, score, streak, avatar, schoolName, className }: EFLeaderboardTileProps) {
  const isTopThree = rank <= 3
  const config = rankConfig[rank]

  return (
    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: rank * 0.05 }} className={cn('flex items-center gap-4 p-4 rounded-lg border transition-all duration-200 hover:bg-ef-surface-elevated', isTopThree && 'border-ef-border-hover', isTopThree && config?.glow, className)}>
      <div className={cn('flex items-center justify-center w-10 h-10 rounded-lg font-bold text-ef-white', isTopThree ? config?.bg : 'bg-ef-surface-elevated')}>
        {isTopThree ? config?.icon : <span className="text-small">#{rank}</span>}
      </div>
      <div className="flex-shrink-0">
        {avatar ? <img src={avatar} alt={name} className="w-10 h-10 rounded-full object-cover border-2 border-ef-border" /> : <div className="w-10 h-10 rounded-full bg-ef-surface-elevated border-2 border-ef-border flex items-center justify-center"><span className="text-ef-primary font-semibold">{name.charAt(0).toUpperCase()}</span></div>}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-body text-ef-white font-semibold truncate">{name}</p>
        {schoolName && <p className="text-caption text-ef-text-secondary truncate">{schoolName}</p>}
      </div>
      <div className="text-right">
        <p className={cn('text-h3 font-bold', isTopThree ? 'text-ef-primary' : 'text-ef-white')}>{score.toLocaleString()}</p>
        {streak !== undefined && streak > 0 && <p className="text-caption text-ef-accent">🔥 {streak} day streak</p>}
      </div>
    </motion.div>
  )
}
