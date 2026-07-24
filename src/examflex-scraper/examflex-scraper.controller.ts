import { Controller, Post, Get, Query } from "@nestjs/common";
import { ExamflexScraperService } from "./examflex-scraper.service";

@Controller("examflex-scraper")
export class ExamflexScraperController {
  constructor(private readonly examflexScraperService: ExamflexScraperService) {}

  @Post("run")
  async triggerFullScrape() {
    const run = await this.examflexScraperService.runFullScrape();
    return {
      message: "Full scrape triggered",
      runType: run.runType,
      status: run.status,
      papersFound: run.papersFound,
      papersAdded: run.papersAdded,
      papersArchived: run.papersArchived,
    };
  }

  @Post("run-incremental")
  async triggerIncrementalScrape() {
    const run = await this.examflexScraperService.runIncrementalScrape();
    return {
      message: "Incremental scrape triggered",
      runType: run.runType,
      status: run.status,
      papersFound: run.papersFound,
      papersAdded: run.papersAdded,
    };
  }

  @Get("status")
  getStatus() {
    return this.examflexScraperService.getScraperStatus();
  }

  @Get("runs")
  async getRuns(@Query("limit") limit?: string) {
    const n = limit ? parseInt(limit, 10) : 20;
    const runs = await this.examflexScraperService.getRunHistory(n);
    return { runs };
  }

  @Post("retention")
  async triggerRetention() {
    const result = await this.examflexScraperService.runRetentionCheck();
    return {
      message: "Retention check completed",
      archived: result.archived,
      summary: result.summary,
    };
  }

  @Get("retention/report")
  async getRetentionReport() {
    return this.examflexScraperService.getRetentionReport();
  }
}
