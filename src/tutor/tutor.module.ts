import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { TutorController } from "./tutor.controller";
import { TutorChatController } from "./tutor-chat.controller";
import { TutorService } from "./tutor.service";
import { AitutorBridgeService } from "./llm/aitutor-bridge.service";
import { TutorSession, TutorMessage } from "./entities/tutor-session.entity";
import { HarvestedItem } from "../omni-harvest/entities/harvested-item.entity";
import { ScrapedPaper } from "../scraper/entities/scraped-paper.entity";
import { ReportsModule } from "../reports/reports.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([TutorSession, TutorMessage, HarvestedItem, ScrapedPaper]),
    ReportsModule,
  ],
  controllers: [TutorController, TutorChatController],
  providers: [TutorService, AitutorBridgeService],
  exports: [TutorService, AitutorBridgeService],
})
export class TutorModule {}
