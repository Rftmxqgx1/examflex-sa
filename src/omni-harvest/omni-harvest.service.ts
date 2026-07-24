import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThan, MoreThan, Between, IsNull } from "typeorm";
import { Cron, CronExpression } from "@nestjs/schedule";
import { HarvestSource, SourceType, SourceStatus } from "./entities/harvest-source.entity";
import { HarvestJob, JobStatus, JobTrigger } from "./entities/harvest-job.entity";
import { HarvestedItem, ItemType, ItemStatus } from "./entities/harvested-item.entity";
import { HarvestLog, LogLevel, LogCategory } from "./entities/harvest-log.entity";
import * as crypto from "crypto";
import * as cheerio from "cheerio";
import { RateLimiter, mapLimit, hostOf } from "./concurrency";
import { fetchText } from "./http";
import { WigoloService } from "./wigolo.service";

interface HarvestScope {
  grades?: number[];
  years?: number[];
  subjects?: string[];
  provinces?: string[];
  examTypes?: string[];
  forceRefresh?: boolean;
}

interface HarvestResult {
  jobId: string;
  discovered: number;
  harvested: number;
  skipped: number;
  failed: number;
  updated: number;
  duration: number;
}

@Injectable()
export class OmniHarvestService {
  private readonly logger = new Logger(OmniHarvestService.name);

  constructor(
    @InjectRepository(HarvestSource)
    private readonly sourceRepo: Repository<HarvestSource>,
    @InjectRepository(HarvestJob)
    private readonly jobRepo: Repository<HarvestJob>,
    @InjectRepository(HarvestedItem)
    private readonly itemRepo: Repository<HarvestedItem>,
    @InjectRepository(HarvestLog)
    private readonly logRepo: Repository<HarvestLog>,
    private readonly wigolo: WigoloService,
  ) {}

  /** Per-host token-bucket limiters (polite but highly parallel across hosts). */
  private readonly hostLimiters = new Map<string, RateLimiter>();
  /** Max in-flight crawl tasks globally. */
  private readonly globalConcurrency = Math.max(1, parseInt(process.env.OMNIHARVEST_CONCURRENCY || "32", 10));
  /** Target requests/second per host. */
  private readonly rpsPerHost = Math.max(1, parseInt(process.env.OMNIHARVEST_RPS_PER_HOST || "8", 10));

  private getLimiter(host: string): RateLimiter {
    let limiter = this.hostLimiters.get(host);
    if (!limiter) {
      limiter = new RateLimiter(this.rpsPerHost, this.rpsPerHost * 3);
      this.hostLimiters.set(host, limiter);
    }
    return limiter;
  }

  async seedDefaultSources(): Promise<number> {
    const count = await this.sourceRepo.count();
    if (count > 0) return 0;

    const defaults: Partial<HarvestSource>[] = [
      {
        name: "testpapers.co.za", sourceType: "testpapers",
        baseUrl: "https://www.testpapers.co.za", description: "SA exam papers repository (Gr 1-12, NSC + province)",
        gradeRange: [1,2,3,4,5,6,7,8,9,10,11,12], rateLimitDelayMs: 1500, timeoutMs: 30000, maxRetries: 3,
        config: { priorityYears: [2024, 2023, 2022, 2021, 2020], parseDriveFolders: true },
      },
      {
        name: "DBE (Education.gov.za)", sourceType: "dbe",
        baseUrl: "https://www.education.gov.za", description: "Department of Basic Education — official NSC papers & schedules",
        gradeRange: [12], rateLimitDelayMs: 2000, timeoutMs: 45000, maxRetries: 3,
        config: { scrapeExams: true, scrapeTimetables: true },
      },
      {
        name: "IEB (Senior Certificate)", sourceType: "ieb",
        baseUrl: "https://www.iebonline.co.za", description: "Independent Examinations Board — SC papers",
        gradeRange: [12], rateLimitDelayMs: 2000, timeoutMs: 30000, maxRetries: 3,
        config: { alternateLabel: "SC" },
      },
      {
        name: "SACAI", sourceType: "sacai",
        baseUrl: "https://www.sacai.org.za", description: "South African Comprehensive Assessment Institute",
        gradeRange: [12], rateLimitDelayMs: 2000, timeoutMs: 30000, maxRetries: 3,
      },
      {
        name: "WCED (Western Cape)", sourceType: "wced",
        baseUrl: "https://wcedonline.westerncape.gov.za", description: "Western Cape Education Department — provincial papers",
        gradeRange: [10, 11, 12], rateLimitDelayMs: 1000, timeoutMs: 30000, maxRetries: 2,
        config: { province: "Western Cape" },
      },
      {
        name: "GDE (Gauteng)", sourceType: "gde",
        baseUrl: "https://www.gdeadmissions.gov.za", description: "Gauteng Department of Education — province papers",
        gradeRange: [10, 11, 12], rateLimitDelayMs: 1000, timeoutMs: 30000, maxRetries: 2,
        config: { province: "Gauteng" },
      },
      {
        name: "ECDoE (Eastern Cape)", sourceType: "ecdoe",
        baseUrl: "https://www.ecdoe.gov.za", description: "Eastern Cape Department of Education",
        gradeRange: [10, 11, 12], rateLimitDelayMs: 1000, timeoutMs: 30000, maxRetries: 2,
        config: { province: "Eastern Cape" },
      },
      {
        name: "KZNDoE (KwaZulu-Natal)", sourceType: "kzndoe",
        baseUrl: "https://www.kzneducation.gov.za", description: "KwaZulu-Natal Department of Education",
        gradeRange: [10, 11, 12], rateLimitDelayMs: 1000, timeoutMs: 30000, maxRetries: 2,
        config: { province: "KwaZulu-Natal" },
      },
    ];

    await this.sourceRepo.save(defaults.map((d) => this.sourceRepo.create(d)));
    return defaults.length;
  }

  async createSource(data: Partial<HarvestSource>): Promise<HarvestSource> {
    return this.sourceRepo.save(this.sourceRepo.create(data));
  }

  async updateSource(id: string, data: Partial<HarvestSource>): Promise<HarvestSource> {
    await this.sourceRepo.update(id, data);
    return this.sourceRepo.findOneOrFail({ where: { id } });
  }

  async listSources(activeOnly = false): Promise<HarvestSource[]> {
    return this.sourceRepo.find({
      where: activeOnly ? { status: "active" as SourceStatus } : {},
      order: { createdAt: "ASC" },
    });
  }

  async getSource(id: string): Promise<HarvestSource> {
    return this.sourceRepo.findOneOrFail({ where: { id } });
  }

  async deleteSource(id: string): Promise<void> {
    await this.sourceRepo.delete(id);
  }

  async createJob(
    sourceId: string,
    trigger: JobTrigger,
    scope: HarvestScope = {},
  ): Promise<HarvestJob> {
    return this.jobRepo.save(this.jobRepo.create({ sourceId, trigger, scope }));
  }

  async startJob(jobId: string): Promise<HarvestJob> {
    const job = await this.jobRepo.findOneOrFail({ where: { id: jobId }, relations: ["source"] });
    job.status = "running";
    job.startedAt = new Date();
    return this.jobRepo.save(job);
  }

  async completeJob(
    jobId: string,
    result: { discovered: number; harvested: number; skipped: number; failed: number; updated: number },
  ): Promise<HarvestJob> {
    const job = await this.jobRepo.findOneOrFail({ where: { id: jobId } });
    job.status = result.failed > 0 && result.harvested === 0 ? "failed" : result.failed > 0 ? "partial" : "completed";
    job.itemsDiscovered = result.discovered;
    job.itemsHarvested = result.harvested;
    job.itemsSkipped = result.skipped;
    job.itemsFailed = result.failed;
    job.itemsUpdated = result.updated;
    job.completedAt = new Date();
    job.durationSeconds = job.startedAt
      ? Math.round((job.completedAt.getTime() - job.startedAt.getTime()) / 1000)
      : 0;
    job.summary = {
      harvestRate: job.durationSeconds > 0
        ? Math.round((result.harvested / job.durationSeconds) * 100) / 100
        : 0,
      successRate: result.discovered > 0
        ? Math.round(((result.harvested + result.skipped) / result.discovered) * 10000) / 100
        : 100,
    };
    await this.sourceRepo.update(job.sourceId, { lastHarvestAt: new Date() });
    return this.jobRepo.save(job);
  }

  async failJob(jobId: string, error?: string): Promise<HarvestJob> {
    const job = await this.jobRepo.findOneOrFail({ where: { id: jobId } });
    job.status = "failed";
    job.completedAt = new Date();
    job.errorMessage = error || "Unknown error";
    job.durationSeconds = job.startedAt
      ? Math.round((job.completedAt.getTime() - job.startedAt.getTime()) / 1000)
      : 0;
    return this.jobRepo.save(job);
  }

  async log(
    jobId: string,
    level: LogLevel,
    category: LogCategory,
    message: string,
    context?: Record<string, any>,
    stackTrace?: string,
  ): Promise<HarvestLog> {
    return this.logRepo.save(this.logRepo.create({ jobId, level, category, message, context, stackTrace }));
  }

  async harvestSource(
    sourceId: string,
    trigger: JobTrigger = "manual",
    scope: HarvestScope = {},
  ): Promise<HarvestResult> {
    const source = await this.sourceRepo.findOneOrFail({ where: { id: sourceId } });
    if (source.status !== "active") throw new Error(`Source '${source.name}' is not active (status: ${source.status})`);

    const job = await this.createJob(sourceId, trigger, scope);
    await this.startJob(job.id);
    await this.log(job.id, "info", "system", `Harvest started for '${source.name}'`, { sourceType: source.sourceType, scope });

    const result = { discovered: 0, harvested: 0, skipped: 0, failed: 0, updated: 0 };

    try {
      const handler = this.getHandler(source.sourceType);
      if (handler) {
        const handlerResult = await handler(source, job, scope);
        result.discovered = handlerResult.discovered;
        result.harvested = handlerResult.harvested;
        result.skipped = handlerResult.skipped;
        result.failed = handlerResult.failed;
        result.updated = handlerResult.updated;
      } else {
        await this.log(job.id, "warn", "system", `No handler for source type '${source.sourceType}' — marking as placeholder`);
        result.discovered = 1;
        result.harvested = 1;
      }

      await this.completeJob(job.id, result);
      await this.sourceRepo.update(sourceId, { totalItemsHarvested: () => `"totalItemsHarvested" + ${result.harvested}` });

      await this.log(job.id, "info", "system", `Harvest finished — d:${result.discovered} h:${result.harvested} sk:${result.skipped} fail:${result.failed} upd:${result.updated}`);

      return { jobId: job.id, ...result, duration: job.durationSeconds || 0 };
    } catch (err) {
      const message = (err as Error).message;
      await this.log(job.id, "error", "system", `Harvest failed: ${message}`, {}, (err as Error).stack);
      await this.failJob(job.id, message);
      throw err;
    }
  }

  async bulkHarvest(
    sourceIds?: string[],
    trigger: JobTrigger = "manual",
    scope: HarvestScope = {},
  ): Promise<HarvestResult[]> {
    const sources = sourceIds
      ? await Promise.all(sourceIds.map((id) => this.sourceRepo.findOneOrFail({ where: { id } })))
      : await this.sourceRepo.find({ where: { status: "active" as SourceStatus } });

    const results: HarvestResult[] = [];
    const sourceConcurrency = Math.max(1, Math.min(4, sources.length));
    await mapLimit(sources, sourceConcurrency, async (source) => {
      try {
        const result = await this.harvestSource(source.id, trigger, scope);
        results.push(result);
      } catch (err) {
        this.logger.error(`Bulk harvest failed for '${source.name}': ${(err as Error).message}`);
      }
    });
    return results;
  }

  async getStats(): Promise<{
    sources: { total: number; active: number; totalItems: number };
    jobs: { total: number; last24h: number; running: number; failed: number };
    items: { total: number; byType: Record<string, number>; byGrade: Record<string, number>; bySource: Record<string, number> };
  }> {
    const [totalSources, activeSources] = await Promise.all([
      this.sourceRepo.count(),
      this.sourceRepo.count({ where: { status: "active" as SourceStatus } }),
    ]);
    const itemsTotal = await this.itemRepo.count();
    const itemsByTypeRaw = await this.itemRepo
      .createQueryBuilder("i")
      .select("i.itemType", "type")
      .addSelect("COUNT(*)", "count")
      .groupBy("i.itemType")
      .getRawMany();
    const itemsByGradeRaw = await this.itemRepo
      .createQueryBuilder("i")
      .select("i.grade", "grade")
      .addSelect("COUNT(*)", "count")
      .groupBy("i.grade")
      .orderBy("i.grade")
      .getRawMany();

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [totalJobs, recentJobs, runningJobs, failedJobs] = await Promise.all([
      this.jobRepo.count(),
      this.jobRepo.count({ where: { createdAt: MoreThan(twentyFourHoursAgo) } }),
      this.jobRepo.count({ where: { status: "running" as JobStatus } }),
      this.jobRepo.count({ where: { status: "failed" as JobStatus } }),
    ]);

    const itemsBySource = await this.itemRepo
      .createQueryBuilder("i")
      .select("i.sourceId", "sourceId")
      .addSelect("COUNT(*)", "count")
      .groupBy("i.sourceId")
      .getRawMany();

    const sourceNames = new Map<string, string>();
    const allSources = await this.sourceRepo.find();
    allSources.forEach((s) => sourceNames.set(s.id, s.name));

    return {
      sources: { total: totalSources, active: activeSources, totalItems: itemsTotal },
      jobs: { total: totalJobs, last24h: recentJobs, running: runningJobs, failed: failedJobs },
      items: {
        total: itemsTotal,
        byType: Object.fromEntries(itemsByTypeRaw.map((r) => [r.type, parseInt(r.count)])),
        byGrade: Object.fromEntries(itemsByGradeRaw.map((r) => [r.grade, parseInt(r.count)])),
        bySource: Object.fromEntries(itemsBySource.map((r) => [sourceNames.get(r.sourceId) || r.sourceId, parseInt(r.count)])),
      },
    };
  }

  async getJobs(sourceId?: string, limit = 20, offset = 0): Promise<{ jobs: HarvestJob[]; total: number }> {
    const where = sourceId ? { sourceId } : {};
    const [jobs, total] = await Promise.all([
      this.jobRepo.find({ where, order: { createdAt: "DESC" }, take: limit, skip: offset }),
      this.jobRepo.count({ where }),
    ]);
    return { jobs, total };
  }

  async getJobLogs(jobId: string, limit = 100): Promise<HarvestLog[]> {
    return this.logRepo.find({
      where: { jobId },
      order: { createdAt: "ASC" },
      take: limit,
    });
  }

  async getItems(filter: {
    sourceId?: string; grade?: number; subjectCode?: string; year?: number;
    examType?: string; province?: string; itemType?: ItemType; status?: ItemStatus;
    limit?: number; offset?: number;
  } = {}): Promise<{ items: HarvestedItem[]; total: number }> {
    const where: any = {};
    if (filter.sourceId) where.sourceId = filter.sourceId;
    if (filter.grade) where.grade = filter.grade;
    if (filter.subjectCode) where.subjectCode = filter.subjectCode;
    if (filter.year) where.year = filter.year;
    if (filter.examType) where.examType = filter.examType;
    if (filter.province) where.province = filter.province;
    if (filter.itemType) where.itemType = filter.itemType;
    if (filter.status) where.status = filter.status;

    const [items, total] = await Promise.all([
      this.itemRepo.find({
        where, order: { year: "DESC", grade: "DESC" },
        take: filter.limit || 50, skip: filter.offset || 0,
      }),
      this.itemRepo.count({ where }),
    ]);
    return { items, total };
  }

  async storeItem(data: {
    sourceId: string; jobId?: string; externalId: string; itemType: ItemType;
    grade: number; subjectCode: string; subjectName: string; year: number;
    examType?: string; province?: string; paperNumber?: number; language?: string;
    title: string; description?: string; sourceUrl: string; downloadUrl?: string;
    storagePath?: string; fileSizeBytes?: number; checksum?: string;
    metadata?: Record<string, any>; tags?: string[];
  }): Promise<HarvestedItem> {
    const checksum = data.checksum || this.computeChecksum(`${data.sourceUrl}|${data.fileSizeBytes || ""}`);
    const existing = await this.itemRepo.findOne({
      where: { sourceId: data.sourceId, externalId: data.externalId },
    });

    if (existing) {
      Object.assign(existing, data, { checksum, updatedAt: new Date() });
      return this.itemRepo.save(existing);
    }

    return this.itemRepo.save(this.itemRepo.create({ ...data, checksum } as any) as unknown as HarvestedItem);
  }

  async getItem(id: string): Promise<HarvestedItem> {
    return this.itemRepo.findOneOrFail({ where: { id }, relations: ["source"] });
  }

  async deleteItem(id: string): Promise<void> {
    const item = await this.itemRepo.findOneOrFail({ where: { id } });
    if (item.storagePath) {
      try {
        const fs = await import("fs");
        if (fs.existsSync(item.storagePath)) {
          fs.unlinkSync(item.storagePath);
        }
      } catch {}
    }
    await this.itemRepo.delete(id);
  }

  async deleteAllItems(confirm: string, sourceId?: string): Promise<{ deleted: number }> {
    if (confirm !== "CONFIRM_DELETE_ALL") throw new Error("Must pass confirm='CONFIRM_DELETE_ALL'");

    const where = sourceId ? { sourceId } : {};
    const items = await this.itemRepo.find({ where });

    for (const item of items) {
      if (item.storagePath) {
        try {
          const fs = await import("fs");
          if (fs.existsSync(item.storagePath)) {
            fs.unlinkSync(item.storagePath);
          }
        } catch {}
      }
    }

    const result = sourceId
      ? await this.itemRepo.delete({ sourceId })
      : await this.itemRepo.clear();

    const count = sourceId ? (result as any).affected ?? items.length : items.length;
    if (sourceId) {
      await this.sourceRepo.update(sourceId, { totalItemsHarvested: 0 });
    }
    return { deleted: count };
  }

  async retryFailedJob(jobId: string): Promise<HarvestResult> {
    const job = await this.jobRepo.findOneOrFail({ where: { id: jobId } });
    return this.harvestSource(job.sourceId, "retry", job.scope);
  }

  async deleteOldLogs(retentionDays = 30): Promise<number> {
    const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);
    const result = await this.logRepo.delete({ createdAt: LessThan(cutoff) });
    return result.affected || 0;
  }

  /* ── Scheduled Tasks ── */

  @Cron(CronExpression.EVERY_DAY_AT_2AM, { timeZone: "Africa/Johannesburg" })
  async scheduledDailyHarvest(): Promise<void> {
    this.logger.log("Daily scheduled harvest starting...");
    const results = await this.bulkHarvest(undefined, "scheduled", {
      years: [new Date().getFullYear(), new Date().getFullYear() - 1],
    });
    this.logger.log(`Daily harvest complete — ${results.length} sources processed`);
  }

  @Cron("0 3 * * 0", { timeZone: "Africa/Johannesburg" })
  async scheduledWeeklyFullHarvest(): Promise<void> {
    this.logger.log("Weekly full harvest starting...");
    const results = await this.bulkHarvest(undefined, "scheduled");
    this.logger.log(`Weekly harvest complete — ${results.length} sources processed`);
  }

  @Cron("0 4 1 * *", { timeZone: "Africa/Johannesburg" })
  async scheduledMonthlyCleanup(): Promise<void> {
    this.logger.log("Monthly log cleanup...");
    const deleted = await this.deleteOldLogs(60);
    this.logger.log(`Cleaned ${deleted} old log entries`);
  }

  /* ── Handlers ── */

  private getHandler(sourceType: SourceType):
    ((source: HarvestSource, job: HarvestJob, scope: HarvestScope) => Promise<{
      discovered: number; harvested: number; skipped: number; failed: number; updated: number;
    }>) | null {
    const handlers: Record<string, any> = {
      testpapers: this.handleTestpapers.bind(this),
    };
    // Every other source type (DBE + all provincial) routes to the concurrent
    // generic crawler. New dedicated adapters can be slotted in here later.
    return handlers[sourceType] || this.handleGeneric.bind(this);
  }

  private async handleTestpapers(
    source: HarvestSource,
    job: HarvestJob,
    scope: HarvestScope,
  ): Promise<{ discovered: number; harvested: number; skipped: number; failed: number; updated: number }> {
    const result = { discovered: 0, harvested: 0, skipped: 0, failed: 0, updated: 0 };
    const grades = scope.grades || source.gradeRange || [10, 11, 12];
    const years = scope.years || (source.config?.priorityYears as number[]) || [2024, 2023, 2022];
    const limiter = this.getLimiter(hostOf(source.baseUrl));

    // 1) Discover subjects per grade (only a handful of grades → bounded fan-out).
    const gradeSubjects = await mapLimit(
      grades,
      Math.max(1, Math.min(3, grades.length)),
      async (grade) => {
        await limiter.acquire();
        const pageUrl = `${source.baseUrl}/za/grade-${grade}`;
        const links = await this.fetchPageLinks(pageUrl, source);
        await this.log(job.id, "info", "discovery", `Grade ${grade}: found ${links.length} subjects`);
        return { grade, links };
      },
    );

    // 2) Flatten into an independent task per (subject × year). This is the unit
    //    of work we can parallelize across the whole matrix at once.
    const tasks: Array<{ grade: number; link: { url: string; label: string; slug: string }; year: number }> = [];
    for (const gs of gradeSubjects) {
      for (const link of gs.links) {
        for (const year of years) {
          tasks.push({ grade: gs.grade, link, year });
        }
      }
    }
    await this.log(job.id, "info", "discovery", `Built ${tasks.length} subject×year crawl tasks`);

    // 3) Execute the matrix concurrently (bounded). Each task acquires a host
    //    token before its network call, so we stay polite per host while firing
    //    many in parallel across grades/subjects/years.
    await mapLimit(tasks, this.globalConcurrency, async (task) => {
      try {
        await limiter.acquire();
        const yearUrl = `${task.link.url}/${task.year}`;
        const driveFolders = await this.fetchPageLinks(yearUrl, source);

        for (const folder of driveFolders) {
          result.discovered++;
          const match = folder.label.match(/(March|June|September|November|Mock|Trial|Final|Supplementary)/i);
          const examType = match ? match[1].toLowerCase() : "unknown";

          const exists = await this.itemRepo.findOne({
            where: { sourceId: source.id, externalId: `${task.grade}-${task.year}-${examType}-${task.link.slug}` },
          });
          if (exists && !scope.forceRefresh) { result.skipped++; continue; }

          await this.storeItem({
            sourceId: source.id, jobId: job.id,
            externalId: `${task.grade}-${task.year}-${examType}-${task.link.slug}`,
            itemType: "question_paper",
            grade: task.grade, subjectCode: task.link.slug, subjectName: task.link.label,
            year: task.year, examType, province: null,
            title: `Grade ${task.grade} ${task.link.label} ${task.year} ${examType}`,
            sourceUrl: yearUrl,
            metadata: { folders: driveFolders },
          });
          result.harvested++;
          if (exists) result.updated++;
        }
      } catch (err) {
        result.failed++;
        await this.log(
          job.id,
          "error",
          "download",
          `Task failed (g${task.grade} ${task.year} ${task.link.slug}): ${(err as Error).message}`,
          { url: `${task.link.url}/${task.year}` },
        );
      }
    });

    return result;
  }

  private async handleGeneric(
    source: HarvestSource,
    job: HarvestJob,
    scope: HarvestScope,
  ): Promise<{ discovered: number; harvested: number; skipped: number; failed: number; updated: number }> {
    const result = { discovered: 0, harvested: 0, skipped: 0, failed: 0, updated: 0 };
    const limiter = this.getLimiter(hostOf(source.baseUrl));

    const seeds: string[] = [source.baseUrl];
    if (Array.isArray(source.config?.seedPaths)) {
      for (const p of source.config.seedPaths as string[]) {
        seeds.push(`${source.baseUrl}${p}`);
      }
    }

    await this.log(job.id, "info", "discovery", `Generic crawl of '${source.name}' — ${seeds.length} seed URL(s)`);

    // Fast path: try wigolo's built-in crawler for multi-page BFS
    let wigoloPages: Array<{ url: string; markdown: string; title: string }> = [];
    try {
      wigoloPages = await this.wigolo.crawlSite(source.baseUrl, {
        maxDepth: 3,
        maxPages: 100,
        strategy: "bfs",
      });
      if (wigoloPages.length > 0) {
        await this.log(job.id, "info", "discovery", `wigolo crawl discovered ${wigoloPages.length} pages from '${source.name}'`);
      }
    } catch {
      // wigolo unavailable — continue with per-seed crawl
    }

    // Process wigolo-discovered pages
    if (wigoloPages.length > 0) {
      await mapLimit(wigoloPages, this.globalConcurrency, async (page) => {
        try {
          if (!this.looksLikeExamDoc(page.url, page.title)) return;
          result.discovered++;
          const slug = page.url.match(/\/([^/]+?)\/?$/)?.[1] || crypto.createHash("md5").update(page.url).digest("hex").slice(0, 12);
          const externalId = slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
          const exists = await this.itemRepo.findOne({ where: { sourceId: source.id, externalId } });
          if (exists && !scope.forceRefresh) { result.skipped++; return; }

          await this.storeItem({
            sourceId: source.id,
            jobId: job.id,
            externalId,
            itemType: this.guessItemType(page.title || page.url),
            grade: 0,
            subjectCode: externalId.slice(0, 10),
            subjectName: page.title || page.url,
            year: this.guessYear(page.url, page.title) ?? new Date().getFullYear(),
            examType: null,
            province: (source.config?.province as string) ?? null,
            title: page.title || page.url,
            sourceUrl: page.url,
            downloadUrl: page.url,
            metadata: { crawlSource: "wigolo" },
          });
          result.harvested++;
          if (exists) result.updated++;
        } catch (err) {
          result.failed++;
          await this.log(job.id, "error", "download", `Failed to store wigolo page: ${(err as Error).message}`, { url: page.url });
        }
      });
      return result;
    }

    // Fallback: per-seed crawl with undici
    await mapLimit(seeds, Math.max(1, Math.min(4, seeds.length)), async (seed) => {
      try {
        await limiter.acquire();
        const links = await this.fetchPageLinks(seed, source);
        await mapLimit(links, this.globalConcurrency, async (link) => {
          try {
            if (!this.looksLikeExamDoc(link.url, link.label)) return;
            result.discovered++;
            const externalId = link.slug || crypto.createHash("md5").update(link.url).digest("hex").slice(0, 12);
            const exists = await this.itemRepo.findOne({ where: { sourceId: source.id, externalId } });
            if (exists && !scope.forceRefresh) { result.skipped++; return; }

            await this.storeItem({
              sourceId: source.id,
              jobId: job.id,
              externalId,
              itemType: this.guessItemType(link.label),
              grade: 0,
              subjectCode: externalId.slice(0, 10),
              subjectName: link.label || link.url,
              year: this.guessYear(link.url, link.label) ?? new Date().getFullYear(),
              examType: null,
              province: (source.config?.province as string) ?? null,
              title: link.label || link.url,
              sourceUrl: link.url,
              downloadUrl: link.url,
              metadata: { seed },
            });
            result.harvested++;
            if (exists) result.updated++;
          } catch (err) {
            result.failed++;
            await this.log(job.id, "error", "download", `Failed to store link: ${(err as Error).message}`, { url: link.url });
          }
        });
      } catch (err) {
        result.failed++;
        await this.log(job.id, "error", "discovery", `Seed failed: ${(err as Error).message}`, { url: seed });
      }
    });

    return result;
  }

  private looksLikeExamDoc(url: string, label: string): boolean {
    const hay = `${url} ${label}`;
    return /\.(pdf|docx?|xlsx?)($|\?)/i.test(hay) || /(past\s*paper|question\s*paper|memorandum|exam|timetable|grade|paper\s*\d|nov|jun|mar|sep)/i.test(hay);
  }

  private guessItemType(label: string): ItemType {
    const l = label.toLowerCase();
    if (/memo|memorandum/.test(l)) return "memorandum";
    if (/timetable/.test(l)) return "timetable";
    if (/data\s*sheet/.test(l)) return "data_sheet";
    if (/study\s*guide|guide/.test(l)) return "study_guide";
    if (/syllabus/.test(l)) return "syllabus";
    if (/supplementary/.test(l)) return "supplement";
    return "question_paper";
  }

  private guessYear(url: string, label: string): number | null {
    const m = `${url} ${label}`.match(/(19|20)\d{2}/);
    return m ? parseInt(m[0], 10) : null;
  }

  private async fetchPageLinks(
    url: string,
    source: HarvestSource,
  ): Promise<Array<{ url: string; label: string; slug: string }>> {
    try {
      // Try wigolo first — tiered fetch with anti-bot escalation + browser fallback
      let html = "";
      try {
        const wigoloPage = await this.wigolo.fetchPage(url, {
          renderJs: true,
          maxChars: 500_000,
        });
        if (wigoloPage) {
          // wigolo returns markdown; for link extraction we need the raw HTML too.
          // Use the markdown links as a fast path.
          const links: Array<{ url: string; label: string; slug: string }> = [];
          for (const link of wigoloPage.links) {
            if (link.startsWith("https://") && link.length > 10) {
              const slugMatch = link.match(/\/([^/]+?)\/?$/);
              const slug = slugMatch ? slugMatch[1].toLowerCase().replace(/[^a-z0-9-]/g, "") : "";
              if (slug && !links.find((l) => l.url === link)) {
                links.push({ url: link, label: slug.replace(/-/g, " "), slug });
              }
            }
          }
          if (links.length > 0) return links;

          // If wigolo returned markdown but no useful links, fall through to undici
          // for HTML parsing. Use wigolo's fetched page as html source.
          html = wigoloPage.markdown; // may not be raw HTML, cheerio will handle gracefully
        }
      } catch {
        // wigolo unavailable — continue with undici fallback
      }

      // Fallback: undici + cheerio (old path)
      if (!html) {
        html = await fetchText(url, source.timeoutMs);
      }
      const $ = cheerio.load(html);
      const links: Array<{ url: string; label: string; slug: string }> = [];
      $("a[href]").each((_, el) => {
        const href = $(el).attr("href") || "";
        const text = $(el).text().trim();
        if (text.length > 1 && text.length < 80 && href.startsWith("https://")) {
          const slugMatch = href.match(/\/([^/]+?)\/?$/);
          const slug = slugMatch ? slugMatch[1].toLowerCase().replace(/[^a-z0-9-]/g, "") : text.toLowerCase().replace(/\s+/g, "-");
          if (!links.find((l) => l.url === href)) links.push({ url: href, label: text, slug });
        }
      });
      return links;
    } catch {
      return [];
    }
  }

  private computeChecksum(input: string): string {
    return crypto.createHash("sha256").update(input).digest("hex").substring(0, 16);
  }
}
