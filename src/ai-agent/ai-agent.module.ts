import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AiAgentController } from "./ai-agent.controller";
import { AiAgentService } from "./ai-agent.service";
import { ScrapedPaper } from "../scraper/universal-scraper.service";
import { HarvestedItem } from "../omni-harvest/entities/harvested-item.entity";

@Module({
  imports: [TypeOrmModule.forFeature([ScrapedPaper, HarvestedItem])],
  controllers: [AiAgentController],
  providers: [AiAgentService],
  exports: [AiAgentService],
})
export class AiAgentModule {}
