import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  Inject,
} from "@nestjs/common";
import { Public } from "../auth/jwt-auth.decorator";
import { PapersService } from "./papers.service";
import { CreatePaperDto } from "./dto/create-paper.dto";
import { QueryPapersDto } from "./dto/query-papers.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "../auth/entities/user.entity";
import { ScrapeRun } from "../examflex-scraper/entities/scrape-run.entity";

@Controller("papers")
export class PapersController {
  constructor(
    private readonly papers: PapersService,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(ScrapeRun)
    private readonly scrapeRunRepo: Repository<ScrapeRun>,
  ) {}

  @Post()
  create(@Body() dto: CreatePaperDto) {
    return this.papers.create(dto);
  }

  @Public()
  @Get("list")
  findAll(@Query() query: QueryPapersDto) {
    return this.papers.findAll(query);
  }

  @Public()
  @Get(":id")
  findById(@Param("id") id: string) {
    return this.papers.findById(id);
  }

  @Public()
  @Get("subject/:subjectCode")
  findBySubject(
    @Param("subjectCode") subjectCode: string,
    @Query("grade") grade?: string,
    @Query("year") year?: string,
  ) {
    return this.papers.findBySubject(
      subjectCode,
      grade ? parseInt(grade, 10) : undefined,
      year ? parseInt(year, 10) : undefined,
    );
  }

  @Public()
  @Get("year/:year")
  getByYear(@Param("year") year: string) {
    return this.papers.getByYear(parseInt(year, 10));
  }

  @Post(":id/download")
  recordDownload(
    @Param("id") id: string,
    @Body("userId") userId?: string,
    @Body("ipAddress") ipAddress?: string,
    @Body("userAgent") userAgent?: string,
  ) {
    return this.papers.recordDownload(id, userId, ipAddress, userAgent);
  }

  @Public()
  @Get(":id/stats")
  getPaperStats(@Param("id") id: string) {
    return this.papers.getDownloadStats(id);
  }

  @Public()
  @Get("stats/summary")
  getSummary() {
    return this.papers.getVolumeSummary();
  }

  @Public()
  @Get("stats/years")
  getYears() {
    return this.papers.getYears();
  }

  @Public()
  @Get("downloads/trends")
  async getDownloadTrends(
    @Query("days") days?: string,
  ) {
    const n = days ? parseInt(days, 10) : 30;
    return this.papers.getDownloadTrends(n);
  }

  @Public()
  @Get("stats/dashboard")
  async getDashboard() {
    const [paperSummary, downloadStats, users, runs] = await Promise.all([
      this.papers.getVolumeSummary(),
      this.papers.getDownloadStats(),
      this.userRepo.find({ select: ["id", "createdAt"], order: { createdAt: "ASC" } }),
      this.scrapeRunRepo.find({ select: ["id", "runType", "status", "startedAt", "completedAt", "papersFound", "papersAdded", "papersArchived", "errorMessage"], order: { startedAt: "DESC" }, take: 50 }),
    ]);

    const provinces = await this.papers.getProvinceDistribution();
    const sources = await this.papers.getSourceDistribution();

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const usersLast30 = users.filter((u) => u.createdAt >= thirtyDaysAgo);

    const byYear = Object.entries(paperSummary.byYear)
      .map(([year, count]) => ({ year: Number(year), count }))
      .sort((a, b) => b.year - a.year);

    return {
      papers: {
        total: paperSummary.totalPapers,
        byYear,
        active: paperSummary.activePapers,
        archived: paperSummary.archivedPapers,
        provinces,
        sources,
      },
      downloads: {
        total: downloadStats.totalDownloads,
        today: downloadStats.downloadsToday,
        thisWeek: downloadStats.downloadsThisWeek,
        thisMonth: downloadStats.downloadsThisMonth,
        topPapers: downloadStats.topPapers,
      },
      users: {
        total: users.length,
        newLast30Days: usersLast30.length,
        registrationsByMonth: this.aggregateByMonth(users),
      },
      scraper: {
        totalRuns: runs.length,
        recent: runs.slice(0, 10).map((r) => ({
          id: r.id,
          type: r.runType,
          status: r.status,
          startedAt: r.startedAt,
          completedAt: r.completedAt,
          found: r.papersFound,
          added: r.papersAdded,
          archived: r.papersArchived,
          error: r.errorMessage,
        })),
        lastRun: runs[0] || null,
      },
    };
  }

  @Public()
  @Post("refresh-subjects")
  async refreshSubjects() {
    const count = await this.papers.refreshSubjectCodes();
    return { updated: count, message: `${count} paper(s) updated` };
  }

  @Patch(":id/archive")
  archivePaper(@Param("id") id: string) {
    return this.papers.archivePaper(id);
  }

  private aggregateByMonth(users: User[]): { month: string; count: number }[] {
    const map = new Map<string, number>();
    for (const u of users) {
      const key = u.createdAt.toISOString().slice(0, 7);
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([month, count]) => ({ month, count }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }
}
