import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ProvinceScraperService, DiscoveredPaper } from "./province-scraper.service";
import { RetentionService } from "./retention.service";
import { ScrapeRun } from "./entities/scrape-run.entity";
import { PapersService } from "../papers/papers.service";
import { CreatePaperDto } from "../papers/dto/create-paper.dto";

export interface ScraperStatus {
  lastRun: { type: string; time: string; status: string } | null;
  papersFound: number;
  papersAdded: number;
  papersArchived: number;
  errors: string[];
}

@Injectable()
export class ExamflexScraperService {
  private readonly logger = new Logger(ExamflexScraperService.name);

  private lastRun: { type: string; time: string; status: string } | null = null;
  private errors: string[] = [];

  constructor(
    private readonly provinceScraperService: ProvinceScraperService,
    private readonly retentionService: RetentionService,
    private readonly papersService: PapersService,
    @InjectRepository(ScrapeRun)
    private readonly scrapeRunRepo: Repository<ScrapeRun>,
  ) {}

  async runFullScrape(): Promise<ScrapeRun> {
    const run = this.scrapeRunRepo.create({
      runType: "full",
      status: "running",
      startedAt: new Date(),
      provincesScraped: this.provinceScraperService.getProvinceNames(),
    });
    const savedRun = await this.scrapeRunRepo.save(run);

    try {
      const currentYear = new Date().getFullYear();
      const targetYears: number[] = [];
      for (let y = 2024; y <= currentYear + 1; y++) {
        targetYears.push(y);
      }

      this.logger.log(`Starting full scrape for years: ${targetYears.join(", ")}`);
      const discovered = await this.provinceScraperService.scrapeAll(targetYears);

      const { added, skipped } = await this.ingestPapers(discovered);
      const { archived } = await this.retentionService.checkAndArchive();

      savedRun.status = "completed";
      savedRun.completedAt = new Date();
      savedRun.papersFound = discovered.length;
      savedRun.papersAdded = added;
      savedRun.papersArchived = archived;

      await this.scrapeRunRepo.save(savedRun);

      this.lastRun = { type: "full", time: new Date().toISOString(), status: "completed" };
      this.errors = [];

      this.logger.log(`Full scrape complete: ${discovered.length} found, ${added} added, ${archived} archived`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      savedRun.status = "failed";
      savedRun.completedAt = new Date();
      savedRun.errorMessage = msg;
      await this.scrapeRunRepo.save(savedRun);

      this.lastRun = { type: "full", time: new Date().toISOString(), status: "failed" };
      this.errors.push(msg);

      this.logger.error(`Full scrape failed: ${msg}`);
    }

    return savedRun;
  }

  async runIncrementalScrape(): Promise<ScrapeRun> {
    const run = this.scrapeRunRepo.create({
      runType: "incremental",
      status: "running",
      startedAt: new Date(),
      provincesScraped: this.provinceScraperService.getProvinceNames(),
    });
    const savedRun = await this.scrapeRunRepo.save(run);

    try {
      const currentYear = new Date().getFullYear();
      const targetYears = [currentYear - 1, currentYear, currentYear + 1].filter((y) => y >= 2024);

      if (targetYears.length === 0) {
        this.logger.warn("No target years eligible for incremental scrape");
        savedRun.status = "completed";
        savedRun.completedAt = new Date();
        await this.scrapeRunRepo.save(savedRun);
        return savedRun;
      }

      this.logger.log(`Starting incremental scrape for years: ${targetYears.join(", ")}`);
      const discovered = await this.provinceScraperService.scrapeAll(targetYears);

      const { added } = await this.ingestPapers(discovered);

      savedRun.status = "completed";
      savedRun.completedAt = new Date();
      savedRun.papersFound = discovered.length;
      savedRun.papersAdded = added;

      await this.scrapeRunRepo.save(savedRun);

      this.lastRun = { type: "incremental", time: new Date().toISOString(), status: "completed" };
      this.errors = [];

      this.logger.log(`Incremental scrape complete: ${discovered.length} found, ${added} added`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      savedRun.status = "failed";
      savedRun.completedAt = new Date();
      savedRun.errorMessage = msg;
      await this.scrapeRunRepo.save(savedRun);

      this.lastRun = { type: "incremental", time: new Date().toISOString(), status: "failed" };
      this.errors.push(msg);

      this.logger.error(`Incremental scrape failed: ${msg}`);
    }

    return savedRun;
  }

  async runRetentionCheck(): Promise<{ archived: number; summary: string[] }> {
    return this.retentionService.checkAndArchive();
  }

  async getRetentionReport(): Promise<any> {
    return this.retentionService.getRetentionSummary();
  }

  getScraperStatus(): ScraperStatus {
    return {
      lastRun: this.lastRun,
      papersFound: 0,
      papersAdded: 0,
      papersArchived: 0,
      errors: [...this.errors],
    };
  }

  async getRunHistory(limit = 20): Promise<ScrapeRun[]> {
    return this.scrapeRunRepo.find({
      order: { startedAt: "DESC" },
      take: limit,
    });
  }

  private async ingestPapers(discovered: DiscoveredPaper[]): Promise<{ added: number; skipped: number }> {
    let added = 0;
    let skipped = 0;

    for (const paper of discovered) {
      const existing = await this.papersService.findBySubject(paper.subjectCode, paper.grade, paper.year);
      const exists = existing.some((p) => p.fileUrl === paper.fileUrl);

      if (exists) {
        skipped++;
        continue;
      }

      const dto: CreatePaperDto = {
        title: paper.title,
        subjectCode: paper.subjectCode,
        grade: paper.grade,
        year: paper.year,
        examType: paper.examType as any,
        paperNumber: paper.paperNumber,
        province: paper.province,
        fileUrl: paper.fileUrl,
        source: paper.source,
      };

      try {
        await this.papersService.create(dto);
        added++;
      } catch (err) {
        this.logger.warn(`Failed to create paper "${paper.title}": ${err instanceof Error ? err.message : err}`);
      }
    }

    return { added, skipped };
  }
}
