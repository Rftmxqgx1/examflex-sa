import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { ExamflexScraperService } from "./examflex-scraper.service";

@Injectable()
export class ExamflexScraperScheduler {
  private readonly logger = new Logger(ExamflexScraperScheduler.name);

  constructor(private readonly examflexScraperService: ExamflexScraperService) {}

  @Cron("0 3 * * 0")
  async handleFullScrape(): Promise<void> {
    this.logger.log("Cron: starting scheduled full scrape (Sunday 03:00)");
    try {
      const run = await this.examflexScraperService.runFullScrape();
      this.logger.log(`Cron: full scrape completed — found: ${run.papersFound}, added: ${run.papersAdded}, archived: ${run.papersArchived}`);
    } catch (err) {
      this.logger.error(`Cron: full scrape failed: ${err instanceof Error ? err.message : err}`);
    }
  }

  @Cron("0 4 * * 1-6")
  async handleIncrementalScrape(): Promise<void> {
    this.logger.log("Cron: starting scheduled incremental scrape (weekdays 04:00)");
    try {
      const run = await this.examflexScraperService.runIncrementalScrape();
      this.logger.log(`Cron: incremental scrape completed — found: ${run.papersFound}, added: ${run.papersAdded}`);
    } catch (err) {
      this.logger.error(`Cron: incremental scrape failed: ${err instanceof Error ? err.message : err}`);
    }
  }
}
