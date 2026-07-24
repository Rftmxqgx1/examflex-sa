import { Controller, Get, Post, Param, Body, Query } from "@nestjs/common";
import { AiStatsService } from "./ai-stats.service";
import { LogQueryDto } from "./dto/log-query.dto";

@Controller("ai-stats")
export class AiStatsController {
  constructor(private readonly aiStats: AiStatsService) {}

  @Post("log")
  logQuery(@Body() dto: LogQueryDto) {
    return this.aiStats.logQuery(dto);
  }

  @Get("stats")
  getStats(@Query("userId") userId?: string, @Query("days") days?: string) {
    return this.aiStats.getStats(userId, days ? parseInt(days, 10) : 30);
  }

  @Get("user/:userId/stats")
  getUserStats(@Param("userId") userId: string) {
    return this.aiStats.getUserStats(userId);
  }

  @Get("volume")
  getVolumeByDay(@Query("since") since?: string) {
    const date = since ? new Date(since) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    return this.aiStats.getVolumeByDay(date);
  }
}
