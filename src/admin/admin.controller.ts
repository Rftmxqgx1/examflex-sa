/**
 * ExamFlex SA — Admin API
 * Rate-limited: 2 scrapes/hour per env SCRAPER_RATE_LIMIT_PER_HOUR
 */

import {
  Controller,
  Post,
  Get,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import { UniversalScraperService } from "../scraper/universal-scraper.service";
import { Public } from "../auth/jwt-auth.decorator";

const SCRAPES_PER_HOUR = parseInt(process.env.SCRAPER_RATE_LIMIT_PER_HOUR || "2", 10);

@Controller("admin")
@UseGuards(ThrottlerGuard)
export class AdminController {
  constructor(private readonly scraper: UniversalScraperService) {}

  @Post("scraper/run")
  @Public()
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: SCRAPES_PER_HOUR, ttl: 3600000 } })
  async runScraper(): Promise<{ discovered: number; downloaded: number; skipped: number; failed: number }> {
    return this.scraper.scrapeAll();
  }

  @Post("scraper/retry-failed")
  @Public()
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async retryFailed(): Promise<{ reset: number }> {
    const count = await this.scraper.retryFailed();
    return { reset: count };
  }

  @Get("scraper/stats")
  @Public()
  async getStats() {
    return this.scraper.getStats();
  }
}
