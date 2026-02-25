'use client'

import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Header } from '@/components/layout/Header'
import { EFButton, EFCard, EFCardHeader, EFNeonBadge, EFInput } from '@/components/ui'
import { papersApi, ExamPaper, ExamPeriodValue } from '@/lib/api'
import { FileText, Download, Search, Calendar, MapPin, Eye, Loader2, AlertCircle } from 'lucide-react'

const EXAM_PERIOD_LABELS: Record<ExamPeriodValue, string> = {
  TERM_1: 'Term 1 (March)',
  TERM_2: 'Term 2 (June)',
  TERM_3: 'Term 3 (September / Prelim)',
  FINAL:  'Final (November)',
}

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-ef-surface-elevated rounded ${className}`} />
}

export default function PapersPage() {
  const [search,          setSearch]          = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedYear,    setSelectedYear]    = useState<number | ''>('')
  const [selectedPeriod,  setSelectedPeriod]  = useState<ExamPeriodValue | ''>('')
  const [selectedProvince,setSelectedProvince]= useState('')

  // ── Available filter options from backend ─────────────────
  const { data: filters } = useQuery({
    queryKey: ['papers', 'filters'],
    queryFn: () => papersApi.getFilters(),
    staleTime: 1000 * 60 * 30,
  })

  // ── Papers list (re-fetches when filters change) ──────────
  const {
    data: papers,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['papers', 'list', selectedSubject, selectedYear, selectedPeriod, selectedProvince],
    queryFn: () => papersApi.list({
      subject:    selectedSubject  || undefined,
      year:       selectedYear     || undefined,
      examPeriod: (selectedPeriod  || undefined) as ExamPeriodValue | undefined,
      province:   selectedProvince || undefined,
    }),
    staleTime: 1000 * 60 * 5,
    retry: 2,
  })

  // ── Client-side text search on top of API results ─────────
  const filteredPapers = (papers ?? []).filter((p) => {
    if (!search) return true
    const term = search.toLowerCase()
    return (
      p.title?.toLowerCase().includes(term) ||
      p.subject?.toLowerCase().includes(term)
    )
  })

  // ── Download handler ──────────────────────────────────────
  const handleView = async (paper: ExamPaper) => {
    try {
      if (paper.url) {
        window.open(paper.url, '_blank', 'noopener,noreferrer')
        return
      }
      const full = await papersApi.getWithAnswers(paper.id)
      if (full?.url) window.open(full.url, '_blank', 'noopener,noreferrer')
    } catch {
      alert('Could not open paper. Please try again.')
    }
  }

  const subjectOptions  = filters?.subjects  ?? []
  const yearOptions     = filters?.years     ?? []
  const provinceOptions = filters?.provinces ?? []
  const periodOptions   = filters?.examPeriods ?? []

  return (
    <div className="min-h-screen bg-ef-background circuit-pattern">
      <Header title="Exam Papers" subtitle="Access past NSC exam papers with memos" />

      <div className="p-6">

        {/* ── Filter bar ─── */}
        <EFCard padding="lg" className="mb-6">
          <div className="flex flex-wrap gap-4">

            {/* Search */}
            <div className="flex-1 min-w-[200px]">
              <EFInput
                placeholder="Search papers…"
                leftIcon={<Search className="w-4 h-4" />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* Subject */}
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-4 py-2 bg-ef-surface-elevated border border-ef-border rounded-lg
                         text-small text-ef-white focus:outline-none focus:border-ef-primary"
            >
              <option value="">All Subjects</option>
              {subjectOptions.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            {/* Year */}
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value ? Number(e.target.value) : '')}
              className="px-4 py-2 bg-ef-surface-elevated border border-ef-border rounded-lg
                         text-small text-ef-white focus:outline-none focus:border-ef-primary"
            >
              <option value="">All Years</option>
              {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>

            {/* Exam period */}
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as ExamPeriodValue | '')}
              className="px-4 py-2 bg-ef-surface-elevated border border-ef-border rounded-lg
                         text-small text-ef-white focus:outline-none focus:border-ef-primary"
            >
              <option value="">All Periods</option>
              {periodOptions.length > 0
                ? periodOptions.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)
                : (Object.entries(EXAM_PERIOD_LABELS) as [ExamPeriodValue, string][]).map(([v, l]) =>
                    <option key={v} value={v}>{l}</option>
                  )
              }
            </select>

            {/* Province */}
            <select
              value={selectedProvince}
              onChange={(e) => setSelectedProvince(e.target.value)}
              className="px-4 py-2 bg-ef-surface-elevated border border-ef-border rounded-lg
                         text-small text-ef-white focus:outline-none focus:border-ef-primary"
            >
              <option value="">All Provinces</option>
              {provinceOptions.length > 0
                ? provinceOptions.map((p) => <option key={p} value={p}>{p}</option>)
                : DEFAULT_PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)
              }
            </select>
          </div>
        </EFCard>

        {/* ── Error state ─── */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-ef-error/10 border border-ef-error/30 flex items-center gap-3 text-ef-error">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-small">Could not load papers. Please try again.</p>
            <EFButton variant="ghost" size="sm" onClick={() => refetch()}>Retry</EFButton>
          </div>
        )}

        {/* ── Loading ─── */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56" />)}
          </div>
        )}

        {/* ── Papers grid ─── */}
        {!isLoading && (
          <>
            {filteredPapers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPapers.map((paper) => (
                  <PaperCard key={paper.id} paper={paper} onView={() => handleView(paper)} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <FileText className="w-12 h-12 text-ef-text-secondary mx-auto mb-4" />
                <p className="text-body text-ef-text-secondary">
                  No papers found matching your criteria.
                </p>
                <EFButton
                  variant="ghost"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setSearch(''); setSelectedSubject(''); setSelectedYear('');
                    setSelectedPeriod(''); setSelectedProvince('')
                  }}
                >
                  Clear Filters
                </EFButton>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

// ─── Paper card component ─────────────────────────────────────────────────────
function PaperCard({ paper, onView }: { paper: ExamPaper; onView: () => void }) {
  const periodLabel = paper.examPeriod
    ? EXAM_PERIOD_LABELS[paper.examPeriod] ?? paper.examPeriod
    : null

  return (
    <EFCard padding="lg" hoverable glowOnHover>
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-lg bg-ef-primary/10 flex items-center justify-center flex-shrink-0">
          <FileText className="w-5 h-5 text-ef-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-body text-ef-white font-semibold truncate">
            {paper.subject ?? 'Exam Paper'}
          </h3>
          {paper.paper && (
            <p className="text-small text-ef-text-secondary">Paper {paper.paper}</p>
          )}
        </div>
      </div>

      {/* Title */}
      {paper.title && (
        <p className="text-small text-ef-white mb-4 line-clamp-2">{paper.title}</p>
      )}

      {/* Badges */}
      <div className="flex flex-wrap gap-2 mb-4">
        <EFNeonBadge variant="default" size="sm">
          <Calendar className="w-3 h-3 mr-1" />
          {paper.year}
        </EFNeonBadge>
        {paper.province && (
          <EFNeonBadge variant="default" size="sm">
            <MapPin className="w-3 h-3 mr-1" />
            {paper.province}
          </EFNeonBadge>
        )}
        {periodLabel && (
          <EFNeonBadge variant="primary" size="sm">{periodLabel}</EFNeonBadge>
        )}
        {paper.hasMemo && (
          <EFNeonBadge variant="success" size="sm">Memo Included</EFNeonBadge>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-3 border-t border-ef-border">
        <span className="text-caption text-ef-text-secondary">
          {paper.downloads != null ? `${paper.downloads.toLocaleString()} downloads` : ''}
        </span>
        <div className="flex gap-2">
          <EFButton variant="ghost" size="sm" onClick={onView}>
            <Eye className="w-4 h-4" />
          </EFButton>
          <EFButton variant="primary" size="sm" onClick={onView}>
            <Download className="w-4 h-4" />
          </EFButton>
        </div>
      </div>
    </EFCard>
  )
}

const DEFAULT_PROVINCES = [
  'National', 'Gauteng', 'Western Cape', 'KwaZulu-Natal',
  'Eastern Cape', 'Limpopo', 'Mpumalanga', 'North West',
  'Free State', 'Northern Cape',
]
