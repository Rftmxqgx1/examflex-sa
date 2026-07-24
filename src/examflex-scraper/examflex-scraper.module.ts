import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ExamflexScraperController } from "./examflex-scraper.controller";
import { ExamflexScraperService } from "./examflex-scraper.service";
import { ExamflexScraperScheduler } from "./examflex-scraper.scheduler";
import { ProvinceScraperService } from "./province-scraper.service";
import { RetentionService } from "./retention.service";
import { ScrapeRun } from "./entities/scrape-run.entity";
import { PapersModule } from "../papers/papers.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([ScrapeRun]),
    forwardRef(() => PapersModule),
  ],
  controllers: [ExamflexScraperController],
  providers: [
    ExamflexScraperService,
    ProvinceScraperService,
    ExamflexScraperScheduler,
    RetentionService,
  ],
  exports: [ExamflexScraperService, ProvinceScraperService],
})
export class ExamflexScraperModule {}
