'use client'

import React from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { EFStatBox, EFProgressRing, EFCard, EFCardHeader, EFButton, EFLeaderboardTile, EFNeonBadge } from '@/components/ui'
import { Brain, FileText, TrendingUp, Target, Zap, ChevronRight, Clock, BookOpen } from 'lucide-react'

const mockData = {
  readinessScore: 78,
  questionsAnswered: 1247,
  accuracy: 73,
  streak: 7,
  weeklyProgress: [65, 72, 68, 80, 75, 82, 78],
  recentSubjects: [
    { id: '1', name: 'Mathematics', progress: 85, color: '#00E5FF' },
    { id: '2', name: 'Physical Sciences', progress: 72, color: '#FF9100' },
    { id: '3', name: 'Life Sciences', progress: 68, color: '#00E676' },
    { id: '4', name: 'English', progress: 91, color: '#FF5252' },
  ],
  leaderboard: [
    { rank: 1, name: 'Lwazi Mkhize', score: 15420, streak: 14, school: 'Grey High' },
    { rank: 2, name: 'Amahle Nkosi', score: 14850, streak: 10, school: "St. Mary's" },
    { rank: 3, name: 'Kairo Williams', score: 14200, streak: 7, school: 'Kingsway' },
    { rank: 4, name: 'Thando Dlamini', score: 13800, streak: 5, school: 'Pretoria Boys' },
    { rank: 5, name: 'Zanele Moloto', score: 13100, streak: 12, school: 'Queens High' },
  ],
  upcomingExams: [
    { id: '1', name: 'Mathematics Paper 1', date: '2024-10-15', daysLeft: 12 },
    { id: '2', name: 'Physical Sciences', date: '2024-10-18', daysLeft: 15 },
    { id: '3', name: 'Life Sciences Paper 2', date: '2024-10-22', daysLeft: 19 },
  ]
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-ef-background circuit-pattern">
      <Header title="Dashboard" subtitle="Welcome back! Ready to ace your exams?" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <EFStatBox value={mockData.readinessScore} label="Readiness Score" variant="primary" icon={<Target className="w-5 h-5" />} trend={{ value: 5, isPositive: true }} />
          <EFStatBox value={mockData.questionsAnswered} label="Questions Answered" variant="accent" icon={<Brain className="w-5 h-5" />} trend={{ value: 12, isPositive: true }} />
          <EFStatBox value={`${mockData.accuracy}%`} label="Accuracy Rate" variant="success" icon={<TrendingUp className="w-5 h-5" />} trend={{ value: 3, isPositive: true }} />
          <EFStatBox value={mockData.streak} label="Day Streak" variant="warning" icon={<Zap className="w-5 h-5" />} trend={{ value: 2, isPositive: true }} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <EFCard padding="lg">
              <EFCardHeader title="Subject Progress" icon={<BookOpen className="w-5 h-5" />} action={<Link href="/analytics"><EFButton variant="ghost" size="sm" rightIcon={<ChevronRight className="w-4 h-4" />}>View All</EFButton></Link>} />
              <div className="space-y-4">
                {mockData.recentSubjects.map((subject) => (
                  <div key={subject.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-small text-ef-white font-medium">{subject.name}</span>
                      <span className="text-small text-ef-text-secondary">{subject.progress}%</span>
                    </div>
                    <div className="h-2 bg-ef-surface-elevated rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${subject.progress}%`, backgroundColor: subject.color, boxShadow: `0 0 10px ${subject.color}40` }} />
                    </div>
                  </div>
                ))}
              </div>
            </EFCard>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <EFCard padding="lg">
                <EFCardHeader title="Upcoming Exams" icon={<Clock className="w-5 h-5" />} />
                <div className="space-y-3">
                  {mockData.upcomingExams.map((exam) => (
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
              <EFCard padding="lg">
                <EFCardHeader title="Weekly Activity" icon={<TrendingUp className="w-5 h-5" />} />
                <div className="flex items-end justify-between h-32 gap-2">
                  {mockData.weeklyProgress.map((value, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full bg-ef-primary/20 rounded-t" style={{ height: `${value}%`, background: `linear-gradient(to top, rgba(0, 229, 255, 0.1), rgba(0, 229, 255, ${value/150}))` }} />
                      <span className="text-caption text-ef-text-secondary">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}</span>
                    </div>
                  ))}
                </div>
              </EFCard>
            </div>
          </div>
          <div className="space-y-6">
            <EFCard padding="lg">
              <EFCardHeader title="Your Readiness" className="mb-0" />
              <div className="flex justify-center">
                <EFProgressRing value={mockData.readinessScore} size="lg" variant="primary" label="NSC Ready" />
              </div>
              <p className="text-center text-small text-ef-text-secondary mt-4">Keep practicing to reach 100%</p>
              <Link href="/quiz" className="block mt-4">
                <EFButton variant="primary" className="w-full">Start Practice</EFButton>
              </Link>
            </EFCard>
            <EFCard padding="lg">
              <EFCardHeader title="Leaderboard" subtitle="Top performers this week" icon={<Zap className="w-5 h-5" />} />
              <div className="space-y-2">
                {mockData.leaderboard.slice(0, 5).map((entry) => (
                  <EFLeaderboardTile key={entry.rank} rank={entry.rank} name={entry.name} score={entry.score} streak={entry.streak} schoolName={entry.school} />
                ))}
              </div>
              <Link href="/analytics">
                <EFButton variant="ghost" size="sm" className="w-full mt-4">View Full Rankings</EFButton>
              </Link>
            </EFCard>
          </div>
        </div>
      </div>
    </div>
  )
}
