import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UniversalScraperService } from "./universal-scraper.service";
import { ScrapedPaper } from "./entities/scraped-paper.entity";
import { AiAgentModule } from "../ai-agent/ai-agent.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([ScrapedPaper]),
    AiAgentModule,
  ],
  providers: [UniversalScraperService],
  exports: [UniversalScraperService],
})
export class ScraperModule {}
