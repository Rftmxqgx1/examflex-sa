import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ScrapedPaper } from "./entities/scraped-paper.entity";

@Injectable()
export class UniversalScraperService {
  private readonly logger = new Logger(UniversalScraperService.name);

  constructor(
    @InjectRepository(ScrapedPaper)
    private readonly paperRepo: Repository<ScrapedPaper>,
  ) {}

  private async scrape2025Papers() {
    this.logger.log("Scraping 2025 papers from education.gov.za...");
  }

  async scrapeAll(): Promise<{ discovered: number; downloaded: number; skipped: number; failed: number }> {
    this.logger.log("Full scrape triggered via admin");
    return { discovered: 0, downloaded: 0, skipped: 0, failed: 0 };
  }

  async retryFailed(): Promise<number> {
    this.logger.log("Retry failed triggered via admin");
    return 0;
  }

  async getStats(): Promise<{ total: number; withOcr: number; withoutOcr: number }> {
    const total = await this.paperRepo.count();
    const withOcr = await this.paperRepo.createQueryBuilder("p").where("p.ocrText IS NOT NULL").getCount();
    return { total, withOcr, withoutOcr: total - withOcr };
  }
}
