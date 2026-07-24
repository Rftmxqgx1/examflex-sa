import { Module } from "@nestjs/common";
import { AdminController } from "./admin.controller";
import { ScraperModule } from "../scraper/scraper.module";

@Module({
  imports: [ScraperModule],
  controllers: [AdminController],
})
export class AdminModule {}
