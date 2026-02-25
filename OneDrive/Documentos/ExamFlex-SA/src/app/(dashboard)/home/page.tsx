'use client'

import React from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { Header } from '@/components/layout/Header'
import {
  EFStatBox, EFProgressRing, EFCard, EFCardHeader,
  EFButton, EFLeaderboardTile, EFNeonBadge,
} from '@/components/ui'
import { analyticsApi, subjectsApi } from '@/lib/api'
import { Brain, TrendingUp, Target, Zap, ChevronRight, Clock, BookOpen, Loader2 } from 'lucide-react'

// ─── Skeleton loader ──────────────────────────────────────────────────────────
function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-ef-surface-elevated rounded ${className}`} />
}

const UPCOMING_EXAMS = [
  { id: '1', name: 'Mathematics Paper 1',      date: '2025-10-15', daysLeft: 12 },
  { id: '2', name: 'Physical Sciences Paper 1', date: '2025-10-18', daysLeft: 15 },
  { id: '3', name: 'Life Sciences Paper 2',     date: '2025-10-22', daysLeft: 19 },
]

const SUBJECT_COLORS = ['#00E5FF', '#FF9100', '#00E676', '#FF5252', '#FFD740', '#AB47BC']

export default function HomePage() {
  // ── Data fetching ─────────────────────────────────────────
  const {
    data: overview,
    isLoading: loadingOverview,
  } = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: () => analyticsApi.overview(),
    staleTime: 1000 * 60 * 2,
    retry: 2,
  })

  // ── Derived values ────────────────────────────────────────
  const readiness     = overview?.readinessScore ?? 0
  const questionsAns  = overview?.totalQuestionsAnswered ?? 0
  const accuracy      = overview?.accuracy ?? 0
  const streak        = overview?.streak ?? 0
  const topicsMastered = overview?.topicsMastered ?? 0
  const totalTopics    = overview?.totalTopics ?? 35
  const subjectProgress = overview?.subjectProgress ?? []
  const weeklyProgress  = overview?.weeklyProgress ?? []

  return (
    <div className="min-h-screen bg-ef-background circuit-pattern">
      <Header title="Dashboard" subtitle="Welcome back! Ready to ace your exams?" />

      <div className="p-6 space-y-6">

        {/* ── Stat boxes ──────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {loadingOverview ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
          ) : (
            <>
              <EFStatBox
                value={readiness}
                label="Readiness Score"
                variant="primary"
                icon={<Target className="w-5 h-5" />}
                trend={{ value: 5, isPositive: true }}
              />
              <EFStatBox
                value={questionsAns.toLocaleString()}
                label="Questions Answered"
                variant="accent"
                icon={<Brain className="w-5 h-5" />}
                trend={{ value: 12, isPositive: true }}
              />
              <EFStatBox
                value={`${accuracy}%`}
                label="Accuracy Rate"
                variant="success"
                icon={<TrendingUp className="w-5 h-5" />}
                trend={{ value: 3, isPositive: true }}
              />
              <EFStatBox
                value={streak}
                label="Day Streak"
                variant="warning"
                icon={<Zap className="w-5 h-5" />}
                trend={{ value: streak > 0 ? 1 : 0, isPositive: true }}
              />
            </>
          )}
        </div>

        {/* ── Main grid ───────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left column — subject progress + weekly + upcoming */}
          <div className="lg:col-span-2 space-y-6">

            {/* Subject progress */}
            <EFCard padding="lg">
              <EFCardHeader
                title="Subject Progress"
                icon={<BookOpen className="w-5 h-5" />}
                action={
                  <Link href="/analytics">
                    <EFButton variant="ghost" size="sm" rightIcon={<ChevronRight className="w-4 h-4" />}>
                      View All
                    </EFButton>
                  </Link>
                }
              />
              {loadingOverview ? (
                <div className="space-y-4 mt-4">
                  {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-8" />)}
                </div>
              ) : subjectProgress.length > 0 ? (
                <div className="space-y-4 mt-4">
                  {subjectProgress.slice(0, 5).map((s, i) => {
                    const color = SUBJECT_COLORS[i % SUBJECT_COLORS.length]
                    const pct = Math.round(s.mastery)
                    return (
                      <div key={s.subject ?? s.subjectName ?? i} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-small text-ef-white font-medium">
                            {s.subject ?? s.subjectName}
                          </span>
                          <span className="text-small text-ef-text-secondary">{pct}%</span>
                        </div>
                        <div className="h-2 bg-ef-surface-elevated rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: color,
                              boxShadow: `0 0 10px ${color}40`,
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-small text-ef-text-secondary mt-4">
                  Start a quiz to see your subject progress here.
                </p>
              )}
            </EFCard>

            {/* Weekly + Upcoming grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Weekly activity */}
              <EFCard padding="lg">
                <EFCardHeader title="Weekly Activity" icon={<TrendingUp className="w-5 h-5" />} />
                <div className="flex items-end justify-between h-32 gap-2 mt-4">
                  {(weeklyProgress.length > 0
                    ? weeklyProgress.map((val, i) => ({ val: typeof val === 'number' ? val : (val as any).score ?? 0, day: ['M','T','W','T','F','S','S'][i] ?? i }))
                    : Array.from({ length: 7 }, (_, i) => ({ val: 0, day: ['M','T','W','T','F','S','S'][i] }))
                  ).map(({ val, day }, i) => {
                    const max = Math.max(...(weeklyProgress.length
                      ? weeklyProgress.map(v => typeof v === 'number' ? v : (v as any).score ?? 0)
                      : [1]), 1)
                    const pct = Math.round((val / max) * 100)
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-2">
                        <div
                          className="w-full rounded-t transition-all duration-500"
                          style={{
                            height: `${pct || 4}%`,
                            background: `linear-gradient(to top, rgba(0,229,255,0.1), rgba(0,229,255,${(pct / 150).toFixed(2)}))`,
                          }}
                        />
                        <span className="text-caption text-ef-text-secondary">{String(day)}</span>
                      </div>
                    )
                  })}
                </div>
              </EFCard>

              {/* Upcoming exams */}
              <EFCard padding="lg">
                <EFCardHeader title="Upcoming Exams" icon={<Clock className="w-5 h-5" />} />
                <div className="space-y-3 mt-4">
                  {UPCOMING_EXAMS.map((exam) => (
                    <div key={exam.id} className="flex items-center justify-between p-3 rounded-lg bg-ef-surface-elevated">
                      <div>
                        <p className="text-small text-ef-white font-medium">{exam.name}</p>
                        <p className="text-caption text-ef-text-secondary">{exam.date}</p>
                      </div>
                      <EFNeonBadge variant="accent">{exam.daysLeft} days</EFNeonBadge>
                    </div>
                  ))}
                </div>
              </EFCard>
            </div>
          </div>

          {/* Right column — readiness + leaderboard */}
          <div className="space-y-6">

            {/* Readiness ring */}
            <EFCard padding="lg">
              <EFCardHeader title="Your Readiness" />
              <div className="flex justify-center mt-4">
                {loadingOverview ? (
                  <Skeleton className="w-40 h-40 rounded-full" />
                ) : (
                  <EFProgressRing
                    value={topicsMastered && totalTopics
                      ? Math.round((topicsMastered / totalTopics) * 100)
                      : readiness}
                    size="lg"
                    variant="primary"
                    label="NSC Ready"
                  />
                )}
              </div>
              <p className="text-center text-small text-ef-text-secondary mt-4">
                {totalTopics - topicsMastered > 0
                  ? `Master ${totalTopics - topicsMastered} more topics to reach 100%`
                  : 'All topics mastered! 🎉'}
              </p>
              <Link href="/quiz" className="block mt-4">
                <EFButton variant="primary" className="w-full">Start Practice</EFButton>
              </Link>
            </EFCard>

            {/* Top performers — static until backend exposes leaderboard */}
            <EFCard padding="lg">
              <EFCardHeader
                title="Top This Week"
                subtitle="National leaderboard"
                icon={<Zap className="w-5 h-5" />}
              />
              <div className="space-y-2 mt-4">
                {TOP_PERFORMERS.map((entry) => (
                  <EFLeaderboardTile
                    key={entry.rank}
                    rank={entry.rank}
                    name={entry.name}
                    score={entry.score}
                    streak={entry.streak}
                    schoolName={entry.school}
                  />
                ))}
              </div>
              <Link href="/analytics">
                <EFButton variant="ghost" size="sm" className="w-full mt-4">
                  View Full Rankings
                </EFButton>
              </Link>
            </EFCard>
          </div>
        </div>
      </div>
    </div>
  )
}

// Static leaderboard — will be replaced once backend exposes /analytics/leaderboard
const TOP_PERFORMERS = [
  { rank: 1, name: 'Lwazi Mkhize',    score: 15420, streak: 14, school: 'Grey High' },
  { rank: 2, name: 'Amahle Nkosi',   score: 14850, streak: 10, school: "St. Mary's" },
  { rank: 3, name: 'Kairo Williams',  score: 14200, streak: 7,  school: 'Kingsway' },
  { rank: 4, name: 'Thando Dlamini', score: 13800, streak: 5,  school: 'Pretoria Boys' },
  { rank: 5, name: 'Zanele Moloto',   score: 13100, streak: 12, school: 'Queens High' },
]
