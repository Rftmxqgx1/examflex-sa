import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Between, LessThanOrEqual, MoreThanOrEqual } from "typeorm";
import { Paper } from "./entities/paper.entity";
import { PaperDownload } from "./entities/paper-download.entity";
import { CreatePaperDto } from "./dto/create-paper.dto";
import { QueryPapersDto } from "./dto/query-papers.dto";

@Injectable()
export class PapersService {
  private readonly logger = new Logger(PapersService.name);

  constructor(
    @InjectRepository(Paper)
    private readonly paperRepo: Repository<Paper>,
    @InjectRepository(PaperDownload)
    private readonly downloadRepo: Repository<PaperDownload>,
  ) {}

  async create(dto: CreatePaperDto): Promise<Paper> {
    const paper = this.paperRepo.create(dto as any);
    return this.paperRepo.save(paper) as unknown as Promise<Paper>;
  }

  async findAll(query: QueryPapersDto): Promise<{ papers: Paper[]; total: number }> {
    const { subjectCode, grade, year, examType, source, province, isActive, page, limit, sortBy, sortOrder } = query;
    const where: any = {};

    if (subjectCode) where.subjectCode = subjectCode;
    if (grade !== undefined) where.grade = grade;
    if (year !== undefined) where.year = year;
    if (examType) where.examType = examType;
    if (source) where.source = source;
    if (province) where.province = province;
    if (isActive !== undefined) where.isActive = isActive;

    const [papers, total] = await this.paperRepo.findAndCount({
      where,
      order: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { papers, total };
  }

  async findById(id: string): Promise<Paper> {
    const paper = await this.paperRepo.findOne({ where: { id } });
    if (!paper) throw new NotFoundException("Paper not found");
    return paper;
  }

  async findBySubject(subjectCode: string, grade?: number, year?: number): Promise<Paper[]> {
    const where: any = { subjectCode, isActive: true };
    if (grade !== undefined) where.grade = grade;
    if (year !== undefined) where.year = year;

    return this.paperRepo.find({
      where,
      order: { year: "DESC", examType: "ASC", paperNumber: "ASC" },
    });
  }

  async getByYear(year: number): Promise<Paper[]> {
    return this.paperRepo.find({
      where: { year, isActive: true },
      order: { subjectCode: "ASC", examType: "ASC", paperNumber: "ASC" },
    });
  }

  async recordDownload(paperId: string, userId?: string, ipAddress?: string, userAgent?: string): Promise<PaperDownload> {
    const paper = await this.findById(paperId);

    const download = this.downloadRepo.create({ paperId, userId, ipAddress, userAgent });
    const saved = await this.downloadRepo.save(download);

    await this.paperRepo.update(paperId, { downloadCount: paper.downloadCount + 1 });

    return saved;
  }

  async getDownloadStats(paperId?: string): Promise<any> {
    if (paperId) {
      await this.findById(paperId);
    }

    const where = paperId ? { paperId } : {};

    const totalDownloads = await this.downloadRepo.count({ where });

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfDay);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const downloadsToday = await this.downloadRepo.count({
      where: { ...where, downloadedAt: MoreThanOrEqual(startOfDay) },
    });
    const downloadsThisWeek = await this.downloadRepo.count({
      where: { ...where, downloadedAt: MoreThanOrEqual(startOfWeek) },
    });
    const downloadsThisMonth = await this.downloadRepo.count({
      where: { ...where, downloadedAt: MoreThanOrEqual(startOfMonth) },
    });

    const topPapers = await this.paperRepo.find({
      where: {},
      order: { downloadCount: "DESC" },
      take: 10,
    });

    return {
      totalDownloads,
      downloadsToday,
      downloadsThisWeek,
      downloadsThisMonth,
      topPapers: topPapers.map((p) => ({
        id: p.id,
        title: p.title,
        subjectCode: p.subjectCode,
        year: p.year,
        downloadCount: p.downloadCount,
      })),
    };
  }

  async archivePaper(id: string): Promise<Paper> {
    const paper = await this.findById(id);
    paper.isArchived = true;
    paper.isActive = false;
    return this.paperRepo.save(paper);
  }

  async bulkArchive(year: number): Promise<number> {
    const result = await this.paperRepo.update(
      { year },
      { isArchived: true, isActive: false },
    );
    return result.affected || 0;
  }

  async getVolumeSummary(): Promise<{
    totalPapers: number;
    byYear: Record<number, number>;
    totalDownloads: number;
    activePapers: number;
    archivedPapers: number;
  }> {
    const all = await this.paperRepo.find();
    const byYear: Record<number, number> = {};
    let totalDownloads = 0;
    let activePapers = 0;
    let archivedPapers = 0;

    for (const p of all) {
      byYear[p.year] = (byYear[p.year] || 0) + 1;
      totalDownloads += p.downloadCount;
      if (p.isActive) activePapers++;
      if (p.isArchived) archivedPapers++;
    }

    return {
      totalPapers: all.length,
      byYear,
      totalDownloads,
      activePapers,
      archivedPapers,
    };
  }

  async getYears(): Promise<number[]> {
    const years = await this.paperRepo
      .createQueryBuilder("paper")
      .select("DISTINCT paper.year", "year")
      .where("paper.isActive = :active", { active: true })
      .orderBy("paper.year", "DESC")
      .getRawMany();

    return years.map((r) => r.year);
  }

  async getDownloadTrends(days = 30): Promise<{ date: string; count: number }[]> {
    const since = new Date();
    since.setDate(since.getDate() - days);
    const downloads = await this.downloadRepo.find({
      where: { downloadedAt: MoreThanOrEqual(since) },
      order: { downloadedAt: "ASC" },
    });
    const dayMap = new Map<string, number>();
    for (const d of downloads) {
      const day = d.downloadedAt.toISOString().slice(0, 10);
      dayMap.set(day, (dayMap.get(day) || 0) + 1);
    }
    return Array.from(dayMap.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async getProvinceDistribution(): Promise<{ province: string; count: number }[]> {
    const result = await this.paperRepo
      .createQueryBuilder("paper")
      .select("paper.province", "province")
      .addSelect("COUNT(*)", "count")
      .where("paper.isActive = :active", { active: true })
      .groupBy("paper.province")
      .orderBy("COUNT(*)", "DESC")
      .getRawMany();
    return result.map((r) => ({ province: r.province || "Unknown", count: Number(r.count) }));
  }

  async getSourceDistribution(): Promise<{ source: string; count: number }[]> {
    const result = await this.paperRepo
      .createQueryBuilder("paper")
      .select("paper.source", "source")
      .addSelect("COUNT(*)", "count")
      .where("paper.isActive = :active", { active: true })
      .groupBy("paper.source")
      .orderBy("COUNT(*)", "DESC")
      .getRawMany();
    return result.map((r) => ({ source: r.source || "unknown", count: Number(r.count) }));
  }

  async refreshSubjectCodes(): Promise<number> {
    const papers = await this.paperRepo.find();
    let updated = 0;

    // Matches the SUBJECT_ALIASES patterns in province-scraper.service.ts
    const patterns: [RegExp, string][] = [
      [/mathematics(?:\s+lit(?:eracy)?)?/i, "MATH"],
      [/math\b(?!.*lit)/i, "MATH"],
      [/mathematical\s+literacy/i, "ML"],
      [/maths?\s+lit/i, "ML"],
      [/physical\s+sciences?/i, "PHY"],
      [/life\s+sciences?/i, "LS"],
      [/agricultur(?:al\s+)?sciences?/i, "AGR"],
      [/marine\s+sciences?/i, "MAR"],
      [/business\s+studies/i, "BUS"],
      [/accounting/i, "ACC"],
      [/economics/i, "ECO"],
      [/geography/i, "GEO"],
      [/history/i, "HIS"],
      [/religion\s+studies/i, "REL"],
      [/life\s+orientation/i, "LO"],
      [/automotive/i, "AUTO"],
      [/fitting\s+(?:and|&)\s+machining/i, "FTM"],
      [/welding\s+(?:and|&)\s+metalwork/i, "WELD"],
      [/woodworking/i, "WOOD"],
      [/construction(?:\s+technology)?/i, "CONS"],
      [/civil\s+services/i, "CSS"],
      [/digital\s+electronics/i, "DEL"],
      [/electronics/i, "ELN"],
      [/power\s+systems/i, "PWS"],
      [/civil\s+technology/i, "CVT"],
      [/electrical\s+technology/i, "ELT"],
      [/mechanical\s+technology/i, "MCT"],
      [/engineering\s+graphics\s+(?:and|&)\s+design/i, "EGD"],
      [/computer\s+applications?\s+technology/i, "CAT"],
      [/information\s+technology/i, "IT"],
      [/technical\s+mathematics/i, "TM"],
      [/technical\s+sciences?/i, "TS"],
      [/dance\s+studies/i, "DAN"],
      [/design/i, "DES"],
      [/drama/i, "DRA"],
      [/music/i, "MUS"],
      [/visual\s+arts?/i, "VA"],
      [/tourism/i, "TOU"],
      [/consumer\s+studies/i, "CST"],
      [/sasl|south\s+african\s+sign\s+language/i, "SASL"],
      [/isizulu|isiZulu/i, "ZUL"],
      [/zulu(?!\s*\()/i, "ZUL"],
      [/isixhosa|isiXhosa/i, "XHO"],
      [/xhosa(?!\s*\()/i, "XHO"],
      [/sepedi/i, "SEP"],
      [/sesotho/i, "SOT"],
      [/setswana/i, "TSW"],
      [/tshivenda/i, "VEN"],
      [/xitsonga/i, "TSO"],
      [/isindebele/i, "NDE"],
      [/siswati/i, "SWA"],
      [/english(?!\s*\()/i, "ENG"],
      [/afrikaans(?!\s*\()/i, "AFR"],
    ];

    for (const paper of papers) {
      const title = paper.title;
      let code = "GEN";
      for (const [re, c] of patterns) {
        if (re.test(title)) { code = c; break; }
      }
      if (code !== paper.subjectCode) {
        await this.paperRepo.update(paper.id, { subjectCode: code });
        updated++;
      }
    }
    return updated;
  }
}
