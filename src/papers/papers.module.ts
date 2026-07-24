import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PapersController } from "./papers.controller";
import { PapersService } from "./papers.service";
import { Paper } from "./entities/paper.entity";
import { PaperDownload } from "./entities/paper-download.entity";
import { User } from "../auth/entities/user.entity";
import { ScrapeRun } from "../examflex-scraper/entities/scrape-run.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Paper, PaperDownload, User, ScrapeRun])],
  controllers: [PapersController],
  providers: [PapersService],
  exports: [PapersService],
})
export class PapersModule {}
