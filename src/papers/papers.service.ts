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
}
