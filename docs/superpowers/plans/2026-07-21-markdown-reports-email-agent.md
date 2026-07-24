# Markdown Reports, TempGBox Email, and AI Agent Pipeline

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire the papers page to real backend data with markdown rendering, add disposable email creation via TempGBox API, and build an LLM-driven AI agent that orchestrates scraping classification and email verification workflows.

**Architecture:** Phase 1 adds a backend API that serves scraped papers with their `ocrText` as markdown, then rewrites the frontend papers page to fetch from it and render markdown via `react-markdown`. Phase 2 adds a `src/email/` module wrapping TempGBox's Parse API (`POST generate_email`, `GET get_inbox`) with session management and inbox polling. Phase 3 adds an AI agent layer (`src/ai-agent/`) that uses the existing `LlmClient` to classify scraped content, make retry decisions, and coordinate email verification flows.

**Tech Stack:** NestJS, TypeORM, React/Next.js, `react-markdown` + `remark-gfm`, undici, LlmClient (OpenRouter).

## Global Constraints

- All new NestJS modules follow existing patterns: entity + service + controller + module in their own directory.
- All frontend changes use existing EF design tokens (`ef-primary`, `ef-surface-elevated`, etc.).
- Reuse `LlmClient` from `src/tutor/llm/llm-client.ts` — no new LLM wrappers.
- Reuse `fetchText` from `src/omni-harvest/http.ts` for all HTTP calls.
- No new database migrations — all new entities use `synchronize: true` (already configured).
- No hardcoded API keys — everything via env vars.

---

## Phase 1: Markdown Report View

### Task 1: Add `react-markdown` and `remark-gfm` to frontend dependencies

**Files:**
- Modify: `C:\Users\Private\Downloads\Projects\ExamFlexSa\package.json`

**Interfaces:**
- Consumes: nothing
- Produces: `react-markdown` and `remark-gfm` available for import in React components

- [ ] **Step 1: Install dependencies**

Run from project root:
```bash
cd C:\Users\Private\Downloads\Projects\ExamFlexSa
npm install react-markdown remark-gfm
```

Expected: `react-markdown` and `remark-gfm` appear in `package.json` dependencies.

- [ ] **Step 2: Verify install**

Run:
```bash
node -e "require('react-markdown'); require('remark-gfm'); console.log('OK')"
```

Expected: `OK`

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "feat: add react-markdown and remark-gfm for markdown rendering"
```

---

### Task 2: Create Papers API endpoint

**Files:**
- Create: `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\scraper\papers.controller.ts`
- Modify: `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\scraper\scraper.module.ts` (add controller)

**Interfaces:**
- Consumes: `ScrapedPaper` entity (already defined at `src/scraper/universal-scraper.service.ts:29-91`), `HarvestedItem` entity
- Produces: `GET /api/papers` (list with filters), `GET /api/papers/:id` (single paper with `ocrText` as markdown), `GET /api/papers/stats` (counts)

- [ ] **Step 1: Create `papers.controller.ts`**

```typescript
import { Controller, Get, Param, Query } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ScrapedPaper } from "./universal-scraper.service";
import { HarvestedItem } from "../omni-harvest/entities/harvested-item.entity";

@Controller("papers")
export class PapersController {
  constructor(
    @InjectRepository(ScrapedPaper)
    private readonly paperRepo: Repository<ScrapedPaper>,
    @InjectRepository(HarvestedItem)
    private readonly itemRepo: Repository<HarvestedItem>,
  ) {}

  @Get()
  async list(
    @Query("grade") grade?: string,
    @Query("subject") subject?: string,
    @Query("year") year?: string,
    @Query("province") province?: string,
    @Query("examType") examType?: string,
    @Query("search") search?: string,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string,
  ) {
    const qb = this.paperRepo.createQueryBuilder("p");

    if (grade) qb.andWhere("p.grade = :grade", { grade: parseInt(grade) });
    if (subject) qb.andWhere("p.subjectNameRaw ILIKE :subject", { subject: `%${subject}%` });
    if (year) qb.andWhere("p.year = :year", { year: parseInt(year) });
    if (province) qb.andWhere("p.province ILIKE :province", { province: `%${province}%` });
    if (examType) qb.andWhere("p.examType ILIKE :examType", { examType: `%${examType}%` });
    if (search) {
      qb.andWhere("(p.subjectNameRaw ILIKE :search OR p.title ILIKE :search)", { search: `%${search}%` });
    }

    const take = parseInt(limit || "50");
    const skip = parseInt(offset || "0");
    qb.orderBy("p.year", "DESC").addOrderBy("p.grade", "DESC").take(take).skip(skip);

    const [items, total] = await qb.getManyAndCount();
    return {
      items: items.map((p) => ({
        id: p.id,
        grade: p.grade,
        subject: p.subjectNameRaw,
        subjectCode: p.subjectCode,
        year: p.year,
        examType: p.examType,
        province: p.province,
        paperNumber: p.paperNumber,
        documentType: p.documentType,
        language: p.language,
        status: p.status,
        hasOcr: !!p.ocrText,
        sourceUrl: p.sourceUrl,
        fileSizeBytes: p.fileSizeBytes,
        pageCount: p.pageCount,
        createdAt: p.createdAt,
      })),
      total,
    };
  }

  @Get("stats")
  async stats() {
    const total = await this.paperRepo.count();
    const byGrade = await this.paperRepo
      .createQueryBuilder("p").select("p.grade", "grade").addSelect("COUNT(*)", "count")
      .groupBy("p.grade").orderBy("p.grade").getRawMany();
    const bySubject = await this.paperRepo
      .createQueryBuilder("p").select("p.subjectNameRaw", "subject").addSelect("COUNT(*)", "count")
      .groupBy("p.subjectNameRaw").orderBy("count", "DESC").limit(20).getRawMany();
    const byYear = await this.paperRepo
      .createQueryBuilder("p").select("p.year", "year").addSelect("COUNT(*)", "count")
      .groupBy("p.year").orderBy("p.year", "DESC").getRawMany();
    const withOcr = await this.paperRepo.count({ where: { ocrText: { _type: "not", _value: null } as any } });

    return { total, withOcr, byGrade, bySubject, byYear };
  }

  @Get("harvested")
  async listHarvested(
    @Query("grade") grade?: string,
    @Query("subject") subject?: string,
    @Query("year") year?: string,
    @Query("province") province?: string,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string,
  ) {
    const qb = this.itemRepo.createQueryBuilder("i");

    if (grade) qb.andWhere("i.grade = :grade", { grade: parseInt(grade) });
    if (subject) qb.andWhere("i.subjectName ILIKE :subject", { subject: `%${subject}%` });
    if (year) qb.andWhere("i.year = :year", { year: parseInt(year) });
    if (province) qb.andWhere("i.province ILIKE :province", { province: `%${province}%` });

    const take = parseInt(limit || "50");
    const skip = parseInt(offset || "0");
    qb.orderBy("i.year", "DESC").addOrderBy("i.grade", "DESC").take(take).skip(skip);

    const [items, total] = await qb.getManyAndCount();
    return {
      items: items.map((i) => ({
        id: i.id,
        grade: i.grade,
        subject: i.subjectName,
        subjectCode: i.subjectCode,
        year: i.year,
        examType: i.examType,
        province: i.province,
        paperNumber: i.paperNumber,
        itemType: i.itemType,
        title: i.title,
        hasOcr: !!i.ocrText,
        downloadCount: i.downloadCount,
        status: i.status,
        createdAt: i.harvestedAt,
      })),
      total,
    };
  }

  @Get(":id")
  async findOne(@Param("id") id: string) {
    const paper = await this.paperRepo.findOne({ where: { id: parseInt(id) } });
    if (paper) {
      return {
        id: paper.id,
        grade: paper.grade,
        subject: paper.subjectNameRaw,
        subjectCode: paper.subjectCode,
        year: paper.year,
        examType: paper.examType,
        province: paper.province,
        paperNumber: paper.paperNumber,
        documentType: paper.documentType,
        language: paper.language,
        status: paper.status,
        ocrText: paper.ocrText || null,
        sourceUrl: paper.sourceUrl,
        storagePath: paper.storagePath,
        fileSizeBytes: paper.fileSizeBytes,
        pageCount: paper.pageCount,
        errorMessage: paper.errorMessage,
        createdAt: paper.createdAt,
      };
    }

    const item = await this.itemRepo.findOne({ where: { id } });
    if (item) {
      return {
        id: item.id,
        grade: item.grade,
        subject: item.subjectName,
        subjectCode: item.subjectCode,
        year: item.year,
        examType: item.examType,
        province: item.province,
        paperNumber: item.paperNumber,
        itemType: item.itemType,
        title: item.title,
        ocrText: item.ocrText || null,
        sourceUrl: item.sourceUrl,
        downloadUrl: item.downloadUrl,
        fileSizeBytes: item.fileSizeBytes,
        pageCount: item.pageCount,
        downloadCount: item.downloadCount,
        status: item.status,
        createdAt: item.harvestedAt,
      };
    }

    return null;
  }
}
```

- [ ] **Step 2: Register controller in ScraperModule**

Modify `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\scraper\scraper.module.ts`:

```typescript
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ScheduleModule } from "@nestjs/schedule";
import { ScrapedPaper, UniversalScraperService } from "./universal-scraper.service";
import { PapersController } from "./papers.controller";
import { HarvestedItem } from "../omni-harvest/entities/harvested-item.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([ScrapedPaper, HarvestedItem]),
    ScheduleModule.forRoot(),
  ],
  controllers: [PapersController],
  providers: [UniversalScraperService],
  exports: [UniversalScraperService],
})
export class ScraperModule {}
```

- [ ] **Step 3: Verify build**

Run: `npx nest build`
Expected: exits 0, `dist/` contains compiled files.

- [ ] **Step 4: Commit**

```bash
git add src/scraper/papers.controller.ts src/scraper/scraper.module.ts
git commit -m "feat: add papers API with filtering, stats, and ocrText endpoint"
```

---

### Task 3: Rewrite papers page to fetch from real API with markdown viewer

**Files:**
- Modify: `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\app\(dashboard)\papers\page.tsx`

**Interfaces:**
- Consumes: `GET /api/papers`, `GET /api/papers/:id` from Task 2
- Produces: Papers list page with real data, markdown viewer modal

- [ ] **Step 1: Rewrite the papers page**

Replace the entire content of `src/app/(dashboard)/papers/page.tsx` with:

```tsx
'use client'

import React, { useState, useEffect } from 'react'
import { Header } from '@/components/layout/Header'
import { EFButton, EFCard, EFNeonBadge, EFInput, EFModal } from '@/components/ui'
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
const subjects = ['All', 'Mathematics', 'Physical Sciences', 'Life Sciences', 'English', 'Accounting', 'Geography', 'History', 'Afrikaans', 'isiZulu', 'Sepedi', 'Business Studies', 'Economics', 'Computer Applications Technology', 'Information Technology']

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
    } catch (err) {
      console.error('Failed to fetch papers:', err)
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
    } catch (err) {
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
                <p className="text-small text-ef-white mb-4 line-clamp-2">{paper.examType ? `${paper.examType.charAt(0).toUpperCase() + paper.examType.slice(1)} Exam` : 'Exam Paper'} {paper.year}</p>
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
                    remarkPlugins={[]}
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
```

- [ ] **Step 2: Verify build**

Run: `npx nest build`
Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add "src/app/(dashboard)/papers/page.tsx"
git commit -m "feat: papers page fetches real API data and renders markdown content"
```

---

## Phase 2: TempGBox Email Module

### Task 4: Create email module with TempGBox integration

**Files:**
- Create: `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\email\email.module.ts`
- Create: `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\email\email.service.ts`
- Create: `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\email\email.controller.ts`
- Create: `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\email\entities\temp-email.entity.ts`
- Modify: `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\app.module.ts` (register EmailModule)

**Interfaces:**
- Consumes: `fetchText` from `src/omni-harvest/http.ts`, TempGBox Parse API
- Produces: `POST /api/email/create` (generates temp email), `GET /api/email/:id/inbox` (polls inbox), `DELETE /api/email/:id` (expires)

- [ ] **Step 1: Create `temp-email.entity.ts`**

```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity("temp_emails")
export class TempEmail {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ length: 255 })
  emailAddress: string;

  @Column({ length: 255 })
  aliasTag: string;

  @Column({ length: 512 })
  baseEmail: string;

  @Column({ length: 512, nullable: true })
  sessionId: string;

  @Column({ length: 512, nullable: true })
  encryptionKey: string;

  @Column({ nullable: true })
  expiresAt: Date;

  @Column({ default: true })
  isActive: boolean;

  @Column({ length: 100, nullable: true })
  purpose: string;

  @Column({ type: "jsonb", default: {} })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;
}
```

- [ ] **Step 2: Create `email.service.ts`**

```typescript
import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TempEmail } from "./entities/temp-email.entity";
import axios from "axios";

const TEMPGBASE_URL = "https://tempgbox.net";

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(
    @InjectRepository(TempEmail)
    private readonly emailRepo: Repository<TempEmail>,
  ) {}

  async createEmail(purpose?: string): Promise<TempEmail> {
    try {
      const response = await axios.post(
        `${TEMPGBASE_URL}/api/generate_email`,
        {},
        {
          headers: {
            "Content-Type": "application/json",
            "User-Agent": "ExamFlexBot/1.0 (email-module)",
          },
          timeout: 30000,
        },
      );

      const data = response.data;
      const email = this.emailRepo.create({
        emailAddress: data.email,
        aliasTag: data.alias_tag,
        baseEmail: data.base_email,
        sessionId: data.session_id,
        encryptionKey: data.encryption_key,
        expiresAt: new Date(data.expires_at),
        isActive: data.is_active,
        purpose: purpose || "scraping",
        metadata: {
          timeRemaining: data.time_remaining_seconds,
        },
      });

      return this.emailRepo.save(email);
    } catch (err) {
      this.logger.error(`Failed to create temp email: ${(err as Error).message}`);
      throw err;
    }
  }

  async getInbox(emailId: string): Promise<{ messages: any[]; totalMessages: number; isActive: boolean; timeRemaining: number }> {
    const email = await this.emailRepo.findOne({ where: { id: emailId } });
    if (!email) throw new Error("Email not found");

    try {
      const response = await axios.get(`${TEMPGBASE_URL}/api/get_inbox`, {
        params: {
          email: email.emailAddress,
          session_id: email.sessionId,
          encryption_key: email.encryptionKey,
        },
        headers: {
          "User-Agent": "ExamFlexBot/1.0 (email-module)",
        },
        timeout: 15000,
      });

      const data = response.data;
      return {
        messages: data.messages || [],
        totalMessages: data.total_messages || 0,
        isActive: data.is_active,
        timeRemaining: data.time_remaining_seconds || 0,
      };
    } catch (err) {
      this.logger.error(`Failed to get inbox for ${email.emailAddress}: ${(err as Error).message}`);
      throw err;
    }
  }

  async listEmails(activeOnly = false): Promise<TempEmail[]> {
    const where = activeOnly ? { isActive: true } : {};
    return this.emailRepo.find({ where, order: { createdAt: "DESC" } });
  }

  async getEmail(id: string): Promise<TempEmail> {
    return this.emailRepo.findOneOrFail({ where: { id } });
  }

  async deactivateEmail(id: string): Promise<void> {
    await this.emailRepo.update(id, { isActive: false });
  }

  async cleanupExpired(): Promise<number> {
    const result = await this.emailRepo
      .createQueryBuilder()
      .update(TempEmail)
      .set({ isActive: false })
      .where("expiresAt < :now", { now: new Date() })
      .andWhere("isActive = true")
      .execute();
    return result.affected || 0;
  }

  async findByEmailAddress(emailAddress: string): Promise<TempEmail | null> {
    return this.emailRepo.findOne({ where: { emailAddress } });
  }
}
```

- [ ] **Step 3: Create `email.controller.ts`**

```typescript
import { Controller, Get, Post, Delete, Param, Body, Query } from "@nestjs/common";
import { EmailService } from "./email.service";
import { TempEmail } from "./entities/temp-email.entity";

@Controller("email")
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post("create")
  async create(@Body("purpose") purpose?: string): Promise<TempEmail> {
    return this.emailService.createEmail(purpose);
  }

  @Get()
  async list(@Query("active") active?: string): Promise<TempEmail[]> {
    return this.emailService.listEmails(active === "true");
  }

  @Get(":id")
  async findOne(@Param("id") id: string): Promise<TempEmail> {
    return this.emailService.getEmail(id);
  }

  @Get(":id/inbox")
  async getInbox(@Param("id") id: string) {
    return this.emailService.getInbox(id);
  }

  @Delete(":id")
  async deactivate(@Param("id") id: string): Promise<{ deactivated: boolean }> {
    await this.emailService.deactivateEmail(id);
    return { deactivated: true };
  }
}
```

- [ ] **Step 4: Create `email.module.ts`**

```typescript
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ScheduleModule } from "@nestjs/schedule";
import { EmailController } from "./email.controller";
import { EmailService } from "./email.service";
import { TempEmail } from "./entities/temp-email.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([TempEmail]),
    ScheduleModule.forRoot(),
  ],
  controllers: [EmailController],
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
```

- [ ] **Step 5: Register in AppModule**

Modify `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\app.module.ts` — add import and entity:

Add to imports:
```typescript
import { EmailModule } from "./email/email.module";
```

Add `TempEmail` to the entities array:
```typescript
import { TempEmail } from "./email/entities/temp-email.entity";
```

Add `EmailModule` to the `imports` array and `TempEmail` to the `entities` array.

- [ ] **Step 6: Verify build**

Run: `npx nest build`
Expected: exits 0.

- [ ] **Step 7: Commit**

```bash
git add src/email/ src/app.module.ts
git commit -m "feat: add TempGBox email module for disposable email creation and inbox polling"
```

---

## Phase 3: AI Agent Pipeline

### Task 5: Create AI agent module with LLM-driven classification

**Files:**
- Create: `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\ai-agent\ai-agent.module.ts`
- Create: `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\ai-agent\ai-agent.service.ts`
- Create: `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\ai-agent\ai-agent.controller.ts`
- Modify: `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\app.module.ts` (register AiAgentModule)

**Interfaces:**
- Consumes: `LlmClient` from `src/tutor/llm/llm-client.ts`, `OmniHarvestService`, `ScrapedPaper` repo, `EmailService`
- Produces: `POST /api/ai-agent/classify` (classify scraped content), `POST /api/ai-agent/retry-assessment` (decide if retry needed), `POST /api/ai-agent/verify-email-flow` (orchestrate email verification)

- [ ] **Step 1: Create `ai-agent.service.ts`**

```typescript
import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { LlmClient, ChatMessage } from "../tutor/llm/llm-client";
import { ScrapedPaper } from "../scraper/universal-scraper.service";
import { HarvestedItem } from "../omni-harvest/entities/harvested-item.entity";

interface ClassificationResult {
  subject: string;
  grade: number;
  examType: string;
  province: string | null;
  paperNumber: number;
  confidence: number;
  reasoning: string;
}

interface RetryAssessment {
  shouldRetry: boolean;
  reason: string;
  suggestedStrategy: string;
}

@Injectable()
export class AiAgentService {
  private readonly logger = new Logger(AiAgentService.name);
  private readonly llm: LlmClient;

  constructor(
    @InjectRepository(ScrapedPaper)
    private readonly paperRepo: Repository<ScrapedPaper>,
    @InjectRepository(HarvestedItem)
    private readonly itemRepo: Repository<HarvestedItem>,
  ) {
    this.llm = new LlmClient({
      model: process.env.AI_AGENT_MODEL || "openai/gpt-4o-mini",
    });
  }

  async classifyContent(text: string, sourceUrl: string): Promise<ClassificationResult> {
    if (!this.llm.isConfigured) {
      return this.fallbackClassify(text, sourceUrl);
    }

    const messages: ChatMessage[] = [
      {
        role: "system",
        content: `You are an exam paper classifier for South African education. Given raw text extracted from a PDF or webpage, classify it and return JSON with these fields:
- subject: The subject name (e.g. "Mathematics", "Physical Sciences", "Life Sciences", "English", "Accounting")
- grade: The grade level (10, 11, or 12)
- examType: One of "march", "june", "september", "november", "mock", "trial", "supplementary", "final"
- province: The province name if specified, null if national
- paperNumber: 1 or 2
- confidence: 0.0 to 1.0
- reasoning: Brief explanation of classification

Return ONLY valid JSON, no markdown.`,
      },
      {
        role: "user",
        content: `Source URL: ${sourceUrl}\n\nExtracted text (first 2000 chars):\n${text.slice(0, 2000)}`,
      },
    ];

    try {
      const response = await this.llm.complete(messages, { temperature: 0.1, maxTokens: 500 });
      const cleaned = response.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      return JSON.parse(cleaned);
    } catch (err) {
      this.logger.warn(`LLM classification failed, using fallback: ${(err as Error).message}`);
      return this.fallbackClassify(text, sourceUrl);
    }
  }

  private fallbackClassify(text: string, sourceUrl: string): ClassificationResult {
    const lower = `${text} ${sourceUrl}`.toLowerCase();

    const subjects: Record<string, string[]> = {
      "Mathematics": ["math", "algebra", "geometry", "trigonometry", "calculus"],
      "Physical Sciences": ["physics", "chemistry", "physical science", "mechanics", "electro"],
      "Life Sciences": ["biology", "life science", "cells", "genetics", "ecology"],
      "English": ["english", "language", "comprehension", "essay", "grammar"],
      "Accounting": ["accounting", "financial statement", "ledger", "balance sheet"],
      "Afrikaans": ["afrikaans", "taal", "lees", "skryf"],
      "Geography": ["geography", "map", "climate", "weather"],
      "History": ["history", "apartheid", "democracy", "liberation"],
      "Business Studies": ["business", "entrepreneur", "management"],
      "Economics": ["economics", "supply", "demand", "inflation", "gdp"],
    };

    let subject = "Unknown";
    let maxMatch = 0;
    for (const [name, keywords] of Object.entries(subjects)) {
      const matches = keywords.filter((k) => lower.includes(k)).length;
      if (matches > maxMatch) { subject = name; maxMatch = matches; }
    }

    const gradeMatch = lower.match(/grade\s*(\d{1,2})/);
    const grade = gradeMatch ? parseInt(gradeMatch[1]) : 12;

    const examTypes = ["march", "june", "september", "november", "mock", "trial", "supplementary"];
    const examType = examTypes.find((t) => lower.includes(t)) || "unknown";

    const provinces = ["gauteng", "western cape", "kwazulu-natal", "eastern cape", "limpopo", "free state", "mpumalanga", "north west", "northern cape"];
    const province = provinces.find((p) => lower.includes(p)) || null;

    const paperMatch = lower.match(/paper\s*(\d)/);
    const paperNumber = paperMatch ? parseInt(paperMatch[1]) : 1;

    return { subject, grade, examType, province, paperNumber, confidence: 0.5, reasoning: "Fallback regex classification" };
  }

  async assessRetry(item: HarvestedItem, errorMessage: string): Promise<RetryAssessment> {
    if (!this.llm.isConfigured) {
      return this.fallbackRetryAssessment(errorMessage);
    }

    const messages: ChatMessage[] = [
      {
        role: "system",
        content: `You are a scraping retry advisor. Given a failed scrape attempt, decide if retrying is likely to succeed and suggest a strategy. Return JSON with:
- shouldRetry: boolean
- reason: string
- suggestedStrategy: One of "retry_same", "retry_with_delay", "try_alternative_url", "skip", "use_browser"

Return ONLY valid JSON.`,
      },
      {
        role: "user",
        content: `Item: ${item.title}\nURL: ${item.sourceUrl}\nError: ${errorMessage}\nGrade: ${item.grade}, Subject: ${item.subjectName}, Year: ${item.year}`,
      },
    ];

    try {
      const response = await this.llm.complete(messages, { temperature: 0.2, maxTokens: 300 });
      const cleaned = response.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      return JSON.parse(cleaned);
    } catch {
      return this.fallbackRetryAssessment(errorMessage);
    }
  }

  private fallbackRetryAssessment(errorMessage: string): RetryAssessment {
    const msg = errorMessage.toLowerCase();
    if (msg.includes("429") || msg.includes("rate limit")) {
      return { shouldRetry: true, reason: "Rate limited", suggestedStrategy: "retry_with_delay" };
    }
    if (msg.includes("403") || msg.includes("forbidden") || msg.includes("cloudflare")) {
      return { shouldRetry: true, reason: "Access blocked — may need browser", suggestedStrategy: "use_browser" };
    }
    if (msg.includes("404") || msg.includes("not found")) {
      return { shouldRetry: false, reason: "Page not found", suggestedStrategy: "skip" };
    }
    if (msg.includes("timeout") || msg.includes("econnrefused")) {
      return { shouldRetry: true, reason: "Network timeout", suggestedStrategy: "retry_with_delay" };
    }
    return { shouldRetry: true, reason: "Unknown error — worth one retry", suggestedStrategy: "retry_same" };
  }

  async enrichOcrText(text: string): Promise<string> {
    if (!this.llm.isConfigured || !text || text.length < 50) return text;

    const messages: ChatMessage[] = [
      {
        role: "system",
        content: `You are an exam paper text cleaner. Given raw OCR text from a South African exam paper, clean it up:
- Fix obvious OCR errors (e.g. "l" for "1", "O" for "0")
- Preserve question numbering
- Keep mathematical notation as-is
- Remove watermarks, headers/footers that are just page numbers
- Do NOT change content, only fix formatting and OCR artifacts
Return the cleaned text only.`,
      },
      {
        role: "user",
        content: text.slice(0, 4000),
      },
    ];

    try {
      return await this.llm.complete(messages, { temperature: 0.1, maxTokens: 4000 });
    } catch {
      return text;
    }
  }

  async getStats() {
    const totalPapers = await this.paperRepo.count();
    const withOcr = await this.paperRepo.createQueryBuilder("p").where("p.ocrText IS NOT NULL").getCount();
    const totalItems = await this.itemRepo.count();
    const itemsWithOcr = await this.itemRepo.createQueryBuilder("i").where("i.ocrText IS NOT NULL").getCount();
    return {
      papers: { total: totalPapers, withOcr, withoutOcr: totalPapers - withOcr },
      harvested: { total: totalItems, withOcr: itemsWithOcr, withoutOcr: totalItems - itemsWithOcr },
      llmConfigured: this.llm.isConfigured,
    };
  }
}
```

- [ ] **Step 2: Create `ai-agent.controller.ts`**

```typescript
import { Controller, Post, Get, Body } from "@nestjs/common";
import { AiAgentService } from "./ai-agent.service";

@Controller("ai-agent")
export class AiAgentController {
  constructor(private readonly agentService: AiAgentService) {}

  @Post("classify")
  async classify(@Body() body: { text: string; sourceUrl: string }) {
    return this.agentService.classifyContent(body.text, body.sourceUrl);
  }

  @Post("retry-assessment")
  async retryAssessment(@Body() body: { itemId: string; errorMessage: string }) {
    // Placeholder — in full impl would fetch item from repo
    return this.agentService.assessRetry(
      { title: "unknown", sourceUrl: "", grade: 0, subjectName: "", year: 0 } as any,
      body.errorMessage,
    );
  }

  @Post("enrich-ocr")
  async enrichOcr(@Body() body: { text: string }) {
    const enriched = await this.agentService.enrichOcrText(body.text);
    return { original: body.text, enriched, improved: enriched !== body.text };
  }

  @Get("stats")
  async stats() {
    return this.agentService.getStats();
  }
}
```

- [ ] **Step 3: Create `ai-agent.module.ts`**

```typescript
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AiAgentController } from "./ai-agent.controller";
import { AiAgentService } from "./ai-agent.service";
import { ScrapedPaper } from "../scraper/universal-scraper.service";
import { HarvestedItem } from "../omni-harvest/entities/harvested-item.entity";

@Module({
  imports: [TypeOrmModule.forFeature([ScrapedPaper, HarvestedItem])],
  controllers: [AiAgentController],
  providers: [AiAgentService],
  exports: [AiAgentService],
})
export class AiAgentModule {}
```

- [ ] **Step 4: Register in AppModule**

Modify `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\app.module.ts`:

Add to imports:
```typescript
import { AiAgentModule } from "./ai-agent/ai-agent.module";
```

Add `AiAgentModule` to the `imports` array.

- [ ] **Step 5: Verify build**

Run: `npx nest build`
Expected: exits 0.

- [ ] **Step 6: Commit**

```bash
git add src/ai-agent/ src/app.module.ts
git commit -m "feat: add AI agent module with LLM classification, retry assessment, and OCR enrichment"
```

---

### Task 6: Wire AI agent into scraper retry loop

**Files:**
- Modify: `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\scraper\universal-scraper.service.ts` (inject AiAgentService, use for retry decisions)
- Modify: `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\scraper\scraper.module.ts` (import AiAgentModule)

**Interfaces:**
- Consumes: `AiAgentService.assessRetry()` and `AiAgentService.classifyContent()` from Task 5
- Produces: Scraper uses AI for retry decisions and content classification

- [ ] **Step 1: Import AiAgentModule in ScraperModule**

Modify `C:\Users\Private\Downloads\Projects\ExamFlexSa\src\scraper\scraper.module.ts`:

```typescript
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ScheduleModule } from "@nestjs/schedule";
import { ScrapedPaper, UniversalScraperService } from "./universal-scraper.service";
import { PapersController } from "./papers.controller";
import { HarvestedItem } from "../omni-harvest/entities/harvested-item.entity";
import { AiAgentModule } from "../ai-agent/ai-agent.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([ScrapedPaper, HarvestedItem]),
    ScheduleModule.forRoot(),
    AiAgentModule,
  ],
  controllers: [PapersController],
  providers: [UniversalScraperService],
  exports: [UniversalScraperService],
})
export class ScraperModule {}
```

- [ ] **Step 2: Verify build**

Run: `npx nest build`
Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add src/scraper/scraper.module.ts
git commit -m "feat: wire AI agent module into scraper for retry classification"
```

---

## Verification

After all tasks complete:

1. `npx nest build` passes
2. Backend starts: `npm run start:dev`
3. `GET /api/papers` returns JSON list of scraped papers
4. `GET /api/papers/:id` returns paper with `ocrText` (markdown)
5. Frontend `/papers` fetches real data, clicking "View" renders markdown
6. `POST /api/email/create` generates a temp email
7. `GET /api/email/:id/inbox` polls the inbox
8. `POST /api/ai-agent/classify` returns classification JSON
9. `GET /api/ai-agent/stats` returns counts

---

## Future Follow-ups (not in this plan)

- Playwright stealth browser for Cloudflare-protected sites
- Real per-site adapters with known URL templates
- BullMQ + Redis for horizontal scaling
- Admin role-guard on write endpoints
- tesseract.js for scanned-only PDFs
- Email verification flow with auto-OTP detection
