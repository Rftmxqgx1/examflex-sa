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
