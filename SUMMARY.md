## Objective
- Build ExamFlex SA: OmniHarvest scrapes Department of Education exam documents into curated data; an AI assistant (powered by vendored AITutorAgent) helps students prepare by walking through each question and formula; plus an immutable report system that integrates high-volume DBE data into the workflow (read-only/tamper-evident, but actionable).

## Important Details
- `src/` is a full-stack monorepo: NestJS backend modules (access, admin, auth, exam-calendar, exam-prep, grades, omni-harvest, reports, scraper, streaks, tutor, users, weak-topics) live alongside a Next.js frontend (src/app, src/components, src/lib, src/store, src/theme, src/middleware.ts). The backend build must EXCLUDE the frontend dirs.
- AITutorAgent (Python, LangGraph + OpenRouter) is vendored into `tutor-agent/` (outside `src/`) and bridged via Flask `serve.py`. Engine selection: if `AITUTOR_AGENT_URL` set → live Python agent; else TS `LlmClient` fallback.
- Immutable reports: content frozen on ingest; "amending" = new record chained to the prior via `prevHash`→`recordHash` (SHA-256). Verify per-record and per-series.
- Repo previously had NO root `package.json`/`tsconfig.json`/`nest-cli.json` (pre-existing gap). Now added. Codebase has latent type errors (never compiled) — fixed essential ones.

## Work State
### Completed
- Root `package.json` (deps pinned to installed versions), `tsconfig.json` (non-strict, `include: src/**/*.ts`), `tsconfig.build.json` (excludes frontend: app, components, lib, store, theme, middleware.ts, *.tsx), `nest-cli.json`.
- `src/tutor/` module: service, controller, entities (TutorSession + TutorMessage), DTOs, `llm-client.ts`, `aitutor-bridge.service.ts`. TutorService ports AITutorAgent (tutorial → Q&A → evaluation) + ExamFlex document walkthrough (extract questions/formulas, evaluate answers).
- `HarvestedItem.ocrText` column added; tutor `resolveOcrText` now prefers `item.ocrText`, falls back to `ScrapedPaper.ocrText`.
- `src/reports/` module (NEW — immutable DBE reports):
  - `entities/official-report.entity.ts` — OfficialReport with hash chain (seriesKey, prevHash, recordHash, documentHash, canonicalContent()).
  - `reports.service.ts` — `ingest` (create-only, idempotent by documentHash), `verify`/`verifySeries` (tamper-evidence), `find`, `findRelevant` (workflow surfacing by grade/subject/province/examType/year), `getContext` (tutor-ready text).
  - `reports.controller.ts` — POST /reports (ingest), GET /reports (filter), POST /reports/match (relevant), GET /reports/:id, GET /reports/:id/verify, GET /reports/series/:seriesKey/verify.
  - `reports.module.ts` — exports ReportsService.
- TutorModule now imports ReportsModule; `startWalkthrough` surfaces relevant official reports into the session (`relatedReportIds`) and injects their context into the AI explanation prompt. TutorSession has `relatedReportIds: string[]`.
- Wired ReportsModule + OfficialReport into `AppModule`.
- Fixed pre-existing compile errors: `CronExpression.EVERY_WEEKDAY_AT_2AM` (doesn't exist in @nestjs/schedule 4.1.2) → `EVERY_DAY_AT_2AM`; TypeORM `create`/`save` overload casts; `clear()` void result in `deleteAllItems`; `src/middleware.ts` (next/server) excluded.
- `npx nest build` succeeds → `dist/main.js` emitted.

### Active
- OmniHarvest 100x scaling (infra-free) — implemented (see below). Next: real per-site adapters (DBE/provincial URL templates) to convert throughput into high-quality structured data; optional BullMQ+Redis for horizontal scale.
- None outstanding from the agreed plan. Optional follow-ups: admin role-guard on POST /reports; backfill `HarvestedItem.ocrText` during harvest; seed script for sample DBE reports.

### Blocked
- None.

## OmniHarvest 100x Scaling (infra-free, COMPLETED)
Goal: turn the single-threaded, sequentially-awaited crawl into a sharded, bounded-concurrency crawl with no new dependencies.
Changes in `src/omni-harvest/`:
- `concurrency.ts` (NEW): `RateLimiter` (per-host token bucket) + `mapLimit` (bounded in-flight tasks) + `hostOf`.
- `http.ts` (NEW): shared undici `Agent` (keep-alive, pipelining, brotli) `fetchText()`. Replaces per-call axios.
- `omni-harvest.service.ts`:
  - Added `hostLimiters`, `globalConcurrency` (env `OMNIHARVEST_CONCURRENCY`, default 32), `rpsPerHost` (env `OMNIHARVEST_RPS_PER_HOST`, default 8), `getLimiter()`.
  - `bulkHarvest` now runs sources concurrently (bounded, 4).
  - `handleTestpapers` rebuilt: discover subjects per grade → flatten to a `(subject × year)` task matrix → execute with `mapLimit` + per-host token bucket.
  - `handleGeneric` replaced the no-op stub with a bounded-concurrent crawler that fans out over seed URLs and stores discovered exam-doc links. `getHandler` routes ALL source types (DBE + 9 provincial: ieb, sacai, wced, gde, ecdoe, kzndoe, …) to it, so every declared source is now actively crawled.
  - `fetchPageLinks` now uses undici `fetchText` (cheerio parsing unchanged).
  - Helpers: `looksLikeExamDoc`, `guessItemType`, `guessYear`.
Throughput levers now active: per-host politeness (token bucket) + massive cross-host/source/matrix parallelism. Real data quality still depends on per-site adapters (Phase 2).

## Next Move
- (Phase 2) Add real per-source adapters with known DBE/provincial URL templates + Playwright fallback for JS-rendered pages, so the 100x throughput yields structured, grade/subject/examType-tagged items.
- (Optional later) Layer BullMQ + Redis + worker pool for horizontal scale across Railway/Vercel deploy slots.
- (Optional) Admin guard on `POST /reports`; backfill `HarvestedItem.ocrText` during harvest; seed script for sample DBE reports.
- Verify runtime: point `DATABASE_URL` at Postgres, boot `npm run start:prod`, trigger a harvest and watch concurrency via logs.

## Scraper OCR + OmniHarvest Backfill (COMPLETED)
Decided direction: keep the scraper's own `ScrapedPaper` crawl, implement the **missing OCR/text-extraction stage**, then write the text into `HarvestedItem.ocrText` so the rest of the pipeline reads from one source of truth.
Changes in `src/scraper/universal-scraper.service.ts`:
- Added dependency `pdf-parse@1.1.1` (+ `src/types/pdf-parse.d.ts` ambient declaration). Regex fallback `extractPdfTextFallback` kept for scanned/odd PDFs.
- Downloads are now flagged `status: "ocr_pending"` (was `downloaded`) so crawl and OCR are decoupled (crawl stays fast).
- New `processOcrStage()` (public + daily `@Cron` 4am): finds `downloaded`/`ocr_pending`/`failed` papers with a storagePath, extracts text via pdf-parse (fallback regex), sets `ocrText` + `status: "ocr_done"`, then backfills.
- New `backfillHarvestedOcr(paper)`: matches `HarvestedItem` by grade+year+examType+province, then by subject name/code (normalized), and writes `ocrText` where it's still null.
- New `backfillAllOcr()`: re-run backfill for all `ocr_done` papers (e.g. after a harvest).
- `UniversalScraperService` now injects `Repository<HarvestedItem>` (global entity, safe import).
- `scrapeAll()` now calls `processOcrStage()` at the end, so OCR + downstream backfill happen right after a crawl (not only on the weekly cron).
Note: the scraper uses grade-registry subject **codes** while OmniHarvest uses testpapers **slugs** for `subjectCode`; backfill matches on subject **name** overlap (not just code) to bridge that gap. Tutor's `resolveOcrText` (grade/subjectCode/year/examType join) now has real `ocrText` to resolve.
Build: `npx nest build` → `dist/main.js` (clean).

## Next Move (scraper)
- Wire OCR stage to also handle DBE/provincial PDFs once those source adapters exist (currently scraper only crawls testpapers.co.za).
- Expose a manual trigger endpoint (e.g. in OmniHarvest/Admin controller) for `processOcrStage` / `backfillAllOcr`.
- For scanned-only PDFs, add `tesseract.js` as a later OCR fallback.

## Relevant Files
- `package.json`, `tsconfig.json`, `tsconfig.build.json`, `nest-cli.json` — build config (root).
- `src/reports/` — immutable official report module (entity, service, controller, module, dto).
- `src/tutor/tutor.service.ts` — walkthrough + official-report integration.
- `src/tutor/entities/tutor-session.entity.ts` — added `relatedReportIds`.
- `src/omni-harvest/entities/harvested-item.entity.ts` — added `ocrText`.
- `src/app.module.ts` — registered ReportsModule + OfficialReport.
- `tutor-agent/` — vendored AITutorAgent + `serve.py` Flask bridge.
