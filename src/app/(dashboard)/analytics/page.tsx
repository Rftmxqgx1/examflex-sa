'use client'

import React, { useState } from 'react'
import { Header } from '@/components/layout/Header'
import { EFStatBox, EFProgressRing, EFCard, EFCardHeader, EFButton } from '@/components/ui'
import { TrendingUp, Target, Zap, BarChart3, Award, Globe } from 'lucide-react'

const mockAnalytics = {
  totalScore: 12450,
  rank: 156,
  totalStudents: 4520,
  accuracy: 73,
  avgTime: 45,
  consistency: 87,
  topicsMastered: 24,
  totalTopics: 35,
  weeklyProgress: [
    { day: 'Mon', score: 850, target: 800 },
    { day: 'Tue', score: 920, target: 800 },
    { day: 'Wed', score: 780, target: 800 },
    { day: 'Thu', score: 1100, target: 900 },
    { day: 'Fri', score: 950, target: 900 },
    { day: 'Sat', score: 1200, target: 1000 },
    { day: 'Sun', score: 1050, target: 1000 },
  ],
  topicBreakdown: [
    { topic: 'Algebra', mastery: 92, questions: 145, accuracy: 88 },
    { topic: 'Calculus', mastery: 78, questions: 98, accuracy: 74 },
    { topic: 'Geometry', mastery: 85, questions: 112, accuracy: 81 },
    { topic: 'Trigonometry', mastery: 71, questions: 89, accuracy: 69 },
    { topic: 'Statistics', mastery: 65, questions: 76, accuracy: 62 },
  ],
  regionalRanking: [
    { province: 'Gauteng', rank: 45, total: 1200 },
    { province: 'Western Cape', rank: 32, total: 850 },
    { province: 'KwaZulu-Natal', rank: 28, total: 720 },
    { province: 'Eastern Cape', rank: 18, total: 540 },
  ]
}

export default function AnalyticsPage() {
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'all'>('week')

  return (
    <div className="min-h-screen bg-ef-background circuit-pattern">
      <Header title="Analytics" subtitle="Track your performance and progress" />
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {(['week', 'month', 'all'] as const).map((t) => (
              <button key={t} onClick={() => setTimeframe(t)} className={`px-4 py-2 rounded-lg text-small font-medium transition-all ${timeframe === t ? 'bg-ef-primary/10 border border-ef-primary text-ef-primary' : 'bg-ef-surface border border-ef-border text-ef-text-secondary hover:text-ef-white'}`}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <EFButton variant="outline" size="sm">Export Report</EFButton>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <EFStatBox value={mockAnalytics.totalScore.toLocaleString()} label="Total Points" variant="primary" icon={<TrendingUp className="w-5 h-5" />} trend={{ value: 12, isPositive: true }} />
          <EFStatBox value={`#${mockAnalytics.rank}`} label="National Rank" variant="accent" icon={<Globe className="w-5 h-5" />} trend={{ value: 5, isPositive: true }} />
          <EFStatBox value={`${mockAnalytics.accuracy}%`} label="Accuracy Rate" variant="success" icon={<Target className="w-5 h-5" />} trend={{ value: 3, isPositive: true }} />
          <EFStatBox value={`${mockAnalytics.consistency}%`} label="Consistency" variant="warning" icon={<Zap className="w-5 h-5" />} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <EFCard padding="lg">
              <EFCardHeader title="Topic Mastery" icon={<BarChart3 className="w-5 h-5" />} subtitle={`${mockAnalytics.topicsMastered} of ${mockAnalytics.totalTopics} topics mastered`} />
              <div className="space-y-4">
                {mockAnalytics.topicBreakdown.map((topic) => (
                  <div key={topic.topic} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-small text-ef-white font-medium">{topic.topic}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-caption text-ef-text-secondary">{topic.questions} questions</span>
                        <span className={`text-small font-medium ${topic.accuracy >= 80 ? 'text-ef-success' : topic.accuracy >= 60 ? 'text-ef-accent' : 'text-ef-error'}`}>{topic.accuracy}%</span>
                      </div>
                    </div>
                    <div className="h-2 bg-ef-surface-elevated rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${topic.mastery}%`, background: topic.mastery >= 80 ? 'linear-gradient(90deg, #00E676, #00C853)' : topic.mastery >= 60 ? 'linear-gradient(90deg, #FF9100, #FF6D00)' : 'linear-gradient(90deg, #FF5252, #D50000)' }} />
                    </div>
                  </div>
                ))}
              </div>
            </EFCard>
            <EFCard padding="lg">
              <EFCardHeader title="Weekly Performance" icon={<TrendingUp className="w-5 h-5" />} />
              <div className="flex items-end justify-between h-48 gap-2">
                {mockAnalytics.weeklyProgress.map((day) => (
                  <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full relative" style={{ height: '180px' }}>
                      <div className="absolute bottom-0 w-full rounded-t" style={{ height: `${(day.score / 1200) * 100}%`, background: day.score >= day.target ? 'linear-gradient(to top, rgba(0, 229, 255, 0.3), rgba(0, 229, 255, 0.8))' : 'linear-gradient(to top, rgba(255, 145, 0, 0.3), rgba(255, 145, 0, 0.8))' }} />
                      <div className="absolute w-full border-t-2 border-dashed border-ef-text-secondary/30" style={{ bottom: `${(day.target / 1200) * 100}%` }} />
                    </div>
                    <span className="text-caption text-ef-text-secondary">{day.day}</span>
                  </div>
                ))}
              </div>
            </EFCard>
          </div>
          <div className="space-y-6">
            <EFCard padding="lg">
              <div className="text-center">
                <EFCardHeader title="Overall Readiness" className="mb-4" />
                <div className="flex justify-center mb-4">
                  <EFProgressRing value={Math.round((mockAnalytics.topicsMastered / mockAnalytics.totalTopics) * 100)} size="lg" variant="primary" label="NSC Ready" />
                </div>
                <p className="text-small text-ef-text-secondary">Master {mockAnalytics.totalTopics - mockAnalytics.topicsMastered} more topics to reach 100%</p>
              </div>
            </EFCard>
            <EFCard padding="lg">
              <EFCardHeader title="Regional Ranking" icon={<Globe className="w-5 h-5" />} />
              <div className="space-y-3">
                {mockAnalytics.regionalRanking.map((region, index) => (
                  <div key={region.province} className="flex items-center justify-between p-3 rounded-lg bg-ef-surface-elevated">
                    <div className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-small font-bold ${index === 0 ? 'bg-ef-primary/20 text-ef-primary' : 'bg-ef-surface border border-ef-border text-ef-text-secondary'}`}>{index + 1}</span>
                      <span className="text-small text-ef-white">{region.province}</span>
                    </div>
                    <span className="text-small text-ef-text-secondary">#{region.rank} / {region.total}</span>
                  </div>
                ))}
              </div>
            </EFCard>
            <EFCard padding="lg">
              <EFCardHeader title="Achievements" icon={<Award className="w-5 h-5" />} />
              <div className="grid grid-cols-3 gap-3">
                {['🔥', '⭐', '🎯', '📈', '🏆', '💯'].map((emoji, i) => (
                  <div key={i} className="aspect-square rounded-lg bg-ef-surface-elevated flex items-center justify-center text-2xl">{emoji}</div>
                ))}
              </div>
            </EFCard>
          </div>
        </div>
      </div>
    </div>
  )
}
