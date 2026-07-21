'use client'

import React, { useState, useEffect } from 'react'
import { Header } from '@/components/layout/Header'
import { EFButton, EFCard, EFNeonBadge, EFInput } from '@/components/ui'
import { FileText, Download, Search, Calendar, MapPin, Eye, X, Loader2 } from 'lucide-react'
import Markdown from 'react-markdown'

interface Paper {
  id: string | number
  grade: number
  subject: string
  subjectCode: string
  year: number
  examType: string
  province: string | null
  paperNumber: number
  documentType: string
  hasOcr: boolean
  sourceUrl: string
  status: string
  createdAt: string
}

interface PaperDetail extends Paper {
  ocrText: string | null
  storagePath: string | null
  fileSizeBytes: number | null
  pageCount: number | null
}

const provinces = ['All', 'National', 'Gauteng', 'Western Cape', 'KwaZulu-Natal', 'Eastern Cape', 'Limpopo', 'Free State', 'Mpumalanga', 'North West', 'Northern Cape']
const years = [2025, 2024, 2023, 2022, 2021, 2020]
const subjects = ['All', 'Mathematics', 'Physical Sciences', 'Life Sciences', 'English', 'Accounting', 'Geography', 'History', 'Afrikaans', 'Business Studies', 'Economics']

export default function PapersPage() {
  const [papers, setPapers] = useState<Paper[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProvince, setSelectedProvince] = useState('All')
  const [selectedYear, setSelectedYear] = useState('All')
  const [selectedSubject, setSelectedSubject] = useState('All')
  const [selectedPaper, setSelectedPaper] = useState<PaperDetail | null>(null)
  const [viewModalOpen, setViewModalOpen] = useState(false)
  const [markdownContent, setMarkdownContent] = useState('')
  const [loadingMarkdown, setLoadingMarkdown] = useState(false)

  const fetchPapers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.set('search', searchQuery)
      if (selectedProvince !== 'All') params.set('province', selectedProvince)
      if (selectedYear !== 'All') params.set('year', selectedYear)
      if (selectedSubject !== 'All') params.set('subject', selectedSubject)
      params.set('limit', '100')

      const res = await fetch(`/api/papers?${params.toString()}`)
      const data = await res.json()
      setPapers(data.items || [])
      setTotal(data.total || 0)
    } catch {
      setPapers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPapers()
  }, [searchQuery, selectedProvince, selectedYear, selectedSubject])

  const handleView = async (paper: Paper) => {
    setViewModalOpen(true)
    setLoadingMarkdown(true)
    setMarkdownContent('')
    try {
      const res = await fetch(`/api/papers/${paper.id}`)
      const detail: PaperDetail = await res.json()
      setSelectedPaper(detail)
      if (detail.ocrText) {
        setMarkdownContent(detail.ocrText)
      } else {
        setMarkdownContent(`*No OCR text available for this paper.*\n\n**Source:** ${detail.sourceUrl}`)
      }
    } catch {
      setMarkdownContent('Failed to load paper content.')
    } finally {
      setLoadingMarkdown(false)
    }
  }

  const handleClose = () => {
    setViewModalOpen(false)
    setSelectedPaper(null)
    setMarkdownContent('')
  }

  return (
    <div className="min-h-screen bg-ef-background circuit-pattern">
      <Header title="Exam Papers" subtitle="Access past NSC exam papers with memos" />
      <div className="p-6">
        <EFCard padding="lg" className="mb-6">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <EFInput placeholder="Search papers..." leftIcon={<Search className="w-4 h-4" />} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className="px-4 py-2 bg-ef-surface-elevated border border-ef-border rounded-lg text-small text-ef-white focus:outline-none focus:border-ef-primary">
              {subjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="px-4 py-2 bg-ef-surface-elevated border border-ef-border rounded-lg text-small text-ef-white focus:outline-none focus:border-ef-primary">
              <option value="All">All Years</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <select value={selectedProvince} onChange={(e) => setSelectedProvince(e.target.value)} className="px-4 py-2 bg-ef-surface-elevated border border-ef-border rounded-lg text-small text-ef-white focus:outline-none focus:border-ef-primary">
              {provinces.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <p className="text-caption text-ef-text-secondary mt-2">{total} papers found</p>
        </EFCard>

        {loading ? (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 text-ef-primary mx-auto mb-4 animate-spin" />
            <p className="text-body text-ef-text-secondary">Loading papers...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {papers.map((paper) => (
              <EFCard key={paper.id} padding="lg" hoverable glowOnHover>
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-ef-primary/10 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-ef-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-body text-ef-white font-semibold truncate">{paper.subject}</h3>
                    <p className="text-small text-ef-text-secondary">Paper {paper.paperNumber} &middot; Grade {paper.grade}</p>
                  </div>
                </div>
                <p className="text-small text-ef-white mb-4 line-clamp-2">
                  {paper.examType ? `${paper.examType.charAt(0).toUpperCase() + paper.examType.slice(1)} Exam` : 'Exam Paper'} {paper.year}
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  <EFNeonBadge variant="default" size="sm"><Calendar className="w-3 h-3 mr-1" />{paper.year}</EFNeonBadge>
                  {paper.province && <EFNeonBadge variant="default" size="sm"><MapPin className="w-3 h-3 mr-1" />{paper.province}</EFNeonBadge>}
                  {paper.hasOcr && <EFNeonBadge variant="success" size="sm">Has Text</EFNeonBadge>}
                  {!paper.hasOcr && <EFNeonBadge variant="warning" size="sm">PDF Only</EFNeonBadge>}
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-ef-border">
                  <span className="text-caption text-ef-text-secondary">{paper.status}</span>
                  <div className="flex gap-2">
                    <EFButton variant="ghost" size="sm" onClick={() => handleView(paper)}>
                      <Eye className="w-4 h-4" />
                    </EFButton>
                    {paper.sourceUrl && (
                      <EFButton variant="primary" size="sm" onClick={() => window.open(paper.sourceUrl, '_blank')}>
                        <Download className="w-4 h-4" />
                      </EFButton>
                    )}
                  </div>
                </div>
              </EFCard>
            ))}
          </div>
        )}

        {!loading && papers.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-ef-text-secondary mx-auto mb-4" />
            <p className="text-body text-ef-text-secondary">No papers found matching your criteria</p>
            <p className="text-caption text-ef-text-secondary mt-2">Try running a harvest to populate data</p>
          </div>
        )}
      </div>

      {viewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={handleClose}>
          <div className="bg-ef-surface rounded-xl border border-ef-border max-w-4xl w-full max-h-[85vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-ef-border">
              <div>
                <h2 className="text-body text-ef-white font-semibold">{selectedPaper?.subject || 'Paper'}</h2>
                <p className="text-caption text-ef-text-secondary">Grade {selectedPaper?.grade} &middot; {selectedPaper?.year} &middot; {selectedPaper?.examType}</p>
              </div>
              <EFButton variant="ghost" size="sm" onClick={handleClose}><X className="w-4 h-4" /></EFButton>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {loadingMarkdown ? (
                <div className="text-center py-12">
                  <Loader2 className="w-8 h-8 text-ef-primary mx-auto mb-4 animate-spin" />
                  <p className="text-body text-ef-text-secondary">Loading markdown content...</p>
                </div>
              ) : (
                <div className="prose prose-invert max-w-none text-ef-white">
                  <Markdown
                    components={{
                      h1: ({children}) => <h1 className="text-2xl font-bold text-ef-white mb-4 border-b border-ef-border pb-2">{children}</h1>,
                      h2: ({children}) => <h2 className="text-xl font-bold text-ef-white mb-3 mt-6">{children}</h2>,
                      h3: ({children}) => <h3 className="text-lg font-semibold text-ef-white mb-2 mt-4">{children}</h3>,
                      p: ({children}) => <p className="text-body text-ef-white mb-3 leading-relaxed">{children}</p>,
                      li: ({children}) => <li className="text-body text-ef-white ml-4 mb-1">{children}</li>,
                      code: ({children, className}) => {
                        const isBlock = className?.includes('language-')
                        return isBlock
                          ? <code className="block bg-ef-background p-3 rounded-lg text-sm text-ef-primary overflow-x-auto my-3">{children}</code>
                          : <code className="bg-ef-background px-1.5 py-0.5 rounded text-sm text-ef-primary">{children}</code>
                      },
                      table: ({children}) => <div className="overflow-x-auto my-4"><table className="w-full text-sm">{children}</table></div>,
                      th: ({children}) => <th className="text-left p-2 border-b border-ef-border text-ef-text-secondary font-medium">{children}</th>,
                      td: ({children}) => <td className="p-2 border-b border-ef-border text-ef-white">{children}</td>,
                      strong: ({children}) => <strong className="text-ef-white font-semibold">{children}</strong>,
                      em: ({children}) => <em className="text-ef-text-secondary italic">{children}</em>,
                    }}
                  >
                    {markdownContent}
                  </Markdown>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
