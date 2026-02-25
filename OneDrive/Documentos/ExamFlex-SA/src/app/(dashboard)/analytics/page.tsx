'use client'

import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Header } from '@/components/layout/Header'
import {
  EFStatBox, EFProgressRing, EFCard, EFCardHeader, EFButton, EFNeonBadge,
} from '@/components/ui'
import { analyticsApi } from '@/lib/api'
import { TrendingUp, Target, Zap, BarChart3, Award, Globe, Loader2, AlertCircle } from 'lucide-react'

type Timeframe = 'week' | 'month' | 'all'

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-ef-surface-elevated rounded ${className}`} />
}

export default function AnalyticsPage() {
  const [timeframe, setTimeframe] = useState<Timeframe>('week')

  // ── User overview (personal stats + subject breakdown) ────
  const { data: overview, isLoading: loadingOverview, error: overviewError } = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: () => analyticsApi.overview(),
    staleTime: 1000 * 60 * 2,
    retry: 2,
  })

  // ── District rankings ─────────────────────────────────────
  const { data: districts, isLoading: loadingDistricts } = useQuery({
    queryKey: ['analytics', 'district-rankings'],
    queryFn: () => analyticsApi.districtRankings(2024),
    staleTime: 1000 * 60 * 10,
    retry: 2,
  })

  // ── National trends ───────────────────────────────────────
  const { data: nationalTrends } = useQuery({
    queryKey: ['analytics', 'national-trends'],
    queryFn: () => analyticsApi.nationalTrends([2022, 2023, 2024]),
    staleTime: 1000 * 60 * 30,
  })

  // ── Derived values ────────────────────────────────────────
  const totalScore    = overview?.totalQuestionsAnswered ?? 0
  const accuracy      = overview?.accuracy ?? 0
  const consistency   = overview?.consistency ?? 0
  const rank          = overview?.rank
  const topicsMastered = overview?.topicsMastered ?? 0
  const totalTopics    = overview?.totalTopics ?? 35
  const topicBreakdown = overview?.topicBreakdown ?? []
  const weeklyProgress = overview?.weeklyProgress ?? []

  const loading = loadingOverview

  return (
    <div className="min-h-screen bg-ef-background circuit-pattern">
      <Header title="Analytics" subtitle="Track your performance and progress" />

      <div className="p-6 space-y-6">

        {/* ── Timeframe toggle + Export ─── */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {(['week', 'month', 'all'] as Timeframe[]).map((t) => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={`px-4 py-2 rounded-lg text-small font-medium transition-all ${
                  timeframe === t
                    ? 'bg-ef-primary/10 border border-ef-primary text-ef-primary'
                    : 'bg-ef-surface border border-ef-border text-ef-text-secondary hover:text-ef-white'
                }`}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <EFButton variant="outline" size="sm">Export Report</EFButton>
        </div>

        {/* ── API error ─── */}
        {overviewError && (
          <div className="p-4 rounded-lg bg-ef-error/10 border border-ef-error/30 flex items-center gap-3 text-ef-error">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-small">Could not load analytics. Please try again.</p>
          </div>
        )}

        {/* ── Stat boxes ─── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
          ) : (
            <>
              <EFStatBox
                value={totalScore.toLocaleString()}
                label="Questions Answered"
                variant="primary"
                icon={<TrendingUp className="w-5 h-5" />}
                trend={{ value: 12, isPositive: true }}
              />
              {rank != null && (
                <EFStatBox
                  value={`#${rank}`}
                  label="National Rank"
                  variant="accent"
                  icon={<Globe className="w-5 h-5" />}
                  trend={{ value: 5, isPositive: true }}
                />
              )}
              <EFStatBox
                value={`${accuracy}%`}
                label="Accuracy Rate"
                variant="success"
                icon={<Target className="w-5 h-5" />}
                trend={{ value: 3, isPositive: true }}
              />
              <EFStatBox
                value={`${consistency}%`}
                label="Consistency"
                variant="warning"
                icon={<Zap className="w-5 h-5" />}
              />
            </>
          )}
        </div>

        {/* ── Main grid ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left — topic mastery + weekly chart */}
          <div className="lg:col-span-2 space-y-6">

            {/* Topic mastery */}
            <EFCard padding="lg">
              <EFCardHeader
                title="Topic Mastery"
                icon={<BarChart3 className="w-5 h-5" />}
                subtitle={`${topicsMastered} of ${totalTopics} topics mastered`}
              />
              {loading ? (
                <div className="space-y-4 mt-4">
                  {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10" />)}
                </div>
              ) : topicBreakdown.length > 0 ? (
                <div className="space-y-4 mt-4">
                  {topicBreakdown.map((topic) => {
                    const mastery = topic.mastery ?? 0
                    const acc = topic.accuracy ?? 0
                    return (
                      <div key={topic.topic} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-small text-ef-white font-medium">{topic.topic}</span>
                          <div className="flex items-center gap-3">
                            {topic.questions != null && (
                              <span className="text-caption text-ef-text-secondary">
                                {topic.questions} questions
                              </span>
                            )}
                            <span className={`text-small font-medium ${
                              acc >= 80 ? 'text-ef-success'
                              : acc >= 60 ? 'text-ef-accent'
                              : 'text-ef-error'
                            }`}>
                              {acc}%
                            </span>
                          </div>
                        </div>
                        <div className="h-2 bg-ef-surface-elevated rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${mastery}%`,
                              background: mastery >= 80
                                ? 'linear-gradient(90deg,#00E676,#00C853)'
                                : mastery >= 60
                                ? 'linear-gradient(90deg,#FF9100,#FF6D00)'
                                : 'linear-gradient(90deg,#FF5252,#D50000)',
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-small text-ef-text-secondary mt-4">
                  Complete quizzes to build your topic mastery map.
                </p>
              )}
            </EFCard>

            {/* Weekly performance chart */}
            <EFCard padding="lg">
              <EFCardHeader title="Weekly Performance" icon={<TrendingUp className="w-5 h-5" />} />
              <div className="flex items-end justify-between h-48 gap-2 mt-4">
                {(weeklyProgress.length > 0
                  ? weeklyProgress.map((v: any, i: number) => ({
                      score: typeof v === 'number' ? v : v?.score ?? 0,
                      target: typeof v === 'object' ? v?.target : undefined,
                      day: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i] ?? `D${i+1}`,
                    }))
                  : Array.from({ length: 7 }, (_, i) => ({ score: 0, target: undefined, day: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i] }))
                ).map(({ score, target, day }, i) => {
                  const maxScore = Math.max(
                    ...weeklyProgress.map((v: any) => typeof v === 'number' ? v : v?.score ?? 0),
                    1,
                  )
                  const pct = Math.round((score / maxScore) * 100)
                  const onTarget = target == null || score >= target
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full relative" style={{ height: 180 }}>
                        <div
                          className="absolute bottom-0 w-full rounded-t transition-all duration-500"
                          style={{
                            height: `${Math.max(pct, 2)}%`,
                            background: onTarget
                              ? 'linear-gradient(to top,rgba(0,229,255,0.3),rgba(0,229,255,0.8))'
                              : 'linear-gradient(to top,rgba(255,145,0,0.3),rgba(255,145,0,0.8))',
                          }}
                        />
                        {target != null && (
                          <div
                            className="absolute w-full border-t-2 border-dashed border-ef-text-secondary/30"
                            style={{ bottom: `${Math.round((target / maxScore) * 100)}%` }}
                          />
                        )}
                      </div>
                      <span className="text-caption text-ef-text-secondary">{day}</span>
                    </div>
                  )
                })}
              </div>
            </EFCard>
          </div>

          {/* Right — readiness + district rankings + achievements */}
          <div className="space-y-6">

            {/* Readiness ring */}
            <EFCard padding="lg">
              <div className="text-center">
                <EFCardHeader title="Overall Readiness" className="mb-4" />
                <div className="flex justify-center mb-4">
                  {loading ? (
                    <Skeleton className="w-40 h-40 rounded-full" />
                  ) : (
                    <EFProgressRing
                      value={totalTopics > 0 ? Math.round((topicsMastered / totalTopics) * 100) : 0}
                      size="lg"
                      variant="primary"
                      label="NSC Ready"
                    />
                  )}
                </div>
                <p className="text-small text-ef-text-secondary">
                  {totalTopics - topicsMastered > 0
                    ? `Master ${totalTopics - topicsMastered} more topics to reach 100%`
                    : 'All topics mastered! 🎉'}
                </p>
              </div>
            </EFCard>

            {/* District rankings from backend */}
            <EFCard padding="lg">
              <EFCardHeader title="District Rankings" icon={<Globe className="w-5 h-5" />} />
              {loadingDistricts ? (
                <div className="space-y-3 mt-4">
                  {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12" />)}
                </div>
              ) : districts && districts.length > 0 ? (
                <div className="space-y-3 mt-4">
                  {districts.slice(0, 5).map((d, idx) => (
                    <div key={d.district} className="flex items-center justify-between p-3 rounded-lg bg-ef-surface-elevated">
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-small font-bold ${
                          idx === 0
                            ? 'bg-ef-primary/20 text-ef-primary'
                            : 'bg-ef-surface border border-ef-border text-ef-text-secondary'
                        }`}>
                          {idx + 1}
                        </span>
                        <div>
                          <p className="text-small text-ef-white">{d.district}</p>
                          <p className="text-caption text-ef-text-secondary">{d.province}</p>
                        </div>
                      </div>
                      <EFNeonBadge variant={idx === 0 ? 'primary' : 'default'} size="sm">
                        {d.passRate}%
                      </EFNeonBadge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-small text-ef-text-secondary mt-4">
                  District data unavailable.
                </p>
              )}
            </EFCard>

            {/* Achievements */}
            <EFCard padding="lg">
              <EFCardHeader title="Achievements" icon={<Award className="w-5 h-5" />} />
              <div className="grid grid-cols-3 gap-3 mt-4">
                {['🔥', '⭐', '🎯', '📈', '🏆', '💯'].map((emoji, i) => (
                  <div
                    key={i}
                    className="aspect-square rounded-lg bg-ef-surface-elevated flex items-center justify-center text-2xl hover:scale-110 transition-transform cursor-pointer"
                  >
                    {emoji}
                  </div>
                ))}
              </div>
            </EFCard>
          </div>
        </div>

        {/* ── National trends section ─── */}
        {nationalTrends && nationalTrends.length > 0 && (
          <EFCard padding="lg">
            <EFCardHeader
              title="National Matric Pass Rates"
              subtitle="Historical NSC performance"
              icon={<TrendingUp className="w-5 h-5" />}
            />
            <div className="flex items-end justify-around h-40 gap-4 mt-4">
              {nationalTrends.map((t) => {
                const pct = t.passRate
                return (
                  <div key={t.year} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-small text-ef-primary font-semibold">{pct}%</span>
                    <div className="w-full rounded-t" style={{
                      height: `${pct}%`,
                      background: 'linear-gradient(to top, rgba(0,229,255,0.2), rgba(0,229,255,0.7))',
                    }} />
                    <span className="text-caption text-ef-text-secondary">{t.year}</span>
                  </div>
                )
              })}
            </div>
          </EFCard>
        )}
      </div>
    </div>
  )
}
