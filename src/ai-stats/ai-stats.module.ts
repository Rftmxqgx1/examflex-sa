import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AiStatsController } from "./ai-stats.controller";
import { AiStatsService } from "./ai-stats.service";
import { AiQueryLog } from "./entities/ai-query-log.entity";

@Module({
  imports: [TypeOrmModule.forFeature([AiQueryLog])],
  controllers: [AiStatsController],
  providers: [AiStatsService],
  exports: [AiStatsService],
})
export class AiStatsModule {}
