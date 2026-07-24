import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ScheduleModule } from "@nestjs/schedule";
import { UniversalScraperService } from "./universal-scraper.service";
import { ScrapedPaper } from "./entities/scraped-paper.entity";
import { PapersController } from "./papers.controller";
import { AiAgentModule } from "../ai-agent/ai-agent.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([ScrapedPaper]),
    ScheduleModule.forRoot(),
    AiAgentModule,
  ],
  controllers: [PapersController],
  providers: [UniversalScraperService],
  exports: [UniversalScraperService],
})
export class ScraperModule {}
