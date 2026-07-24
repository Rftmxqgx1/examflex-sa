import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Between } from "typeorm";
import { AiQueryLog } from "./entities/ai-query-log.entity";
import { LogQueryDto } from "./dto/log-query.dto";

@Injectable()
export class AiStatsService {
  private readonly logger = new Logger(AiStatsService.name);

  constructor(
    @InjectRepository(AiQueryLog)
    private readonly logRepo: Repository<AiQueryLog>,
  ) {}

  async logQuery(dto: LogQueryDto): Promise<AiQueryLog> {
    const record = this.logRepo.create(dto);
    return this.logRepo.save(record);
  }

  async getStats(userId?: string, days = 30): Promise<{
    totalQueries: number;
    avgResponseTime: number | null;
    totalTokensUsed: number;
    queriesByDay: { date: string; count: number }[];
    topLanguages: { language: string; count: number }[];
    topSubjects: { subjectCode: string; count: number }[];
    successRate: number;
  }> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const where: any = { createdAt: Between(since, new Date()) };
    if (userId) where.userId = userId;

    const recent = await this.logRepo.find({ where });

    const totalQueries = recent.length;
    const totalTokensUsed = recent.reduce((sum, r) => sum + r.tokensUsed, 0);
    const responseTimes = recent.filter((r) => r.responseTimeMs !== null).map((r) => r.responseTimeMs!);
    const avgResponseTime =
      responseTimes.length > 0
        ? Math.round((responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length) * 100) / 100
        : null;

    const successCount = recent.filter((r) => r.success).length;
    const successRate = totalQueries > 0 ? Math.round((successCount / totalQueries) * 10000) / 100 : 100;

    const dayMap = new Map<string, number>();
    const langMap = new Map<string, number>();
    const subjectMap = new Map<string, number>();

    for (const r of recent) {
      const day = r.createdAt.toISOString().slice(0, 10);
      dayMap.set(day, (dayMap.get(day) || 0) + 1);

      if (r.language) langMap.set(r.language, (langMap.get(r.language) || 0) + 1);
      if (r.subjectCode) subjectMap.set(r.subjectCode, (subjectMap.get(r.subjectCode) || 0) + 1);
    }

    const queriesByDay = Array.from(dayMap.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const topLanguages = Array.from(langMap.entries())
      .map(([language, count]) => ({ language, count }))
      .sort((a, b) => b.count - a.count);

    const topSubjects = Array.from(subjectMap.entries())
      .map(([subjectCode, count]) => ({ subjectCode, count }))
      .sort((a, b) => b.count - a.count);

    return {
      totalQueries,
      avgResponseTime,
      totalTokensUsed,
      queriesByDay,
      topLanguages,
      topSubjects,
      successRate,
    };
  }

  async getUserStats(userId: string): Promise<{
    totalQueries: number;
    avgResponseTime: number | null;
    totalTokensUsed: number;
    successRate: number;
    topLanguages: { language: string; count: number }[];
    topSubjects: { subjectCode: string; count: number }[];
  }> {
    const all = await this.logRepo.find({ where: { userId } });

    const totalQueries = all.length;
    const totalTokensUsed = all.reduce((sum, r) => sum + r.tokensUsed, 0);
    const responseTimes = all.filter((r) => r.responseTimeMs !== null).map((r) => r.responseTimeMs!);
    const avgResponseTime =
      responseTimes.length > 0
        ? Math.round((responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length) * 100) / 100
        : null;

    const successCount = all.filter((r) => r.success).length;
    const successRate = totalQueries > 0 ? Math.round((successCount / totalQueries) * 10000) / 100 : 100;

    const langMap = new Map<string, number>();
    const subjectMap = new Map<string, number>();

    for (const r of all) {
      if (r.language) langMap.set(r.language, (langMap.get(r.language) || 0) + 1);
      if (r.subjectCode) subjectMap.set(r.subjectCode, (subjectMap.get(r.subjectCode) || 0) + 1);
    }

    return {
      totalQueries,
      avgResponseTime,
      totalTokensUsed,
      successRate,
      topLanguages: Array.from(langMap.entries())
        .map(([language, count]) => ({ language, count }))
        .sort((a, b) => b.count - a.count),
      topSubjects: Array.from(subjectMap.entries())
        .map(([subjectCode, count]) => ({ subjectCode, count }))
        .sort((a, b) => b.count - a.count),
    };
  }

  async getVolumeByDay(since: Date): Promise<{ date: string; count: number }[]> {
    const logs = await this.logRepo.find({
      where: { createdAt: Between(since, new Date()) },
    });

    const dayMap = new Map<string, number>();
    for (const r of logs) {
      const day = r.createdAt.toISOString().slice(0, 10);
      dayMap.set(day, (dayMap.get(day) || 0) + 1);
    }

    return Array.from(dayMap.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }
}
