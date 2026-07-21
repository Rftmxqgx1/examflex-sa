import { Controller, Get, Param, Query } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ScrapedPaper } from "./universal-scraper.service";
import { HarvestedItem } from "../omni-harvest/entities/harvested-item.entity";

@Controller("papers")
export class PapersController {
  constructor(
    @InjectRepository(ScrapedPaper)
    private readonly paperRepo: Repository<ScrapedPaper>,
    @InjectRepository(HarvestedItem)
    private readonly itemRepo: Repository<HarvestedItem>,
  ) {}

  @Get()
  async list(
    @Query("grade") grade?: string,
    @Query("subject") subject?: string,
    @Query("year") year?: string,
    @Query("province") province?: string,
    @Query("examType") examType?: string,
    @Query("search") search?: string,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string,
  ) {
    const qb = this.paperRepo.createQueryBuilder("p");

    if (grade) qb.andWhere("p.grade = :grade", { grade: parseInt(grade) });
    if (subject) qb.andWhere("p.subjectNameRaw ILIKE :subject", { subject: `%${subject}%` });
    if (year) qb.andWhere("p.year = :year", { year: parseInt(year) });
    if (province) qb.andWhere("p.province ILIKE :province", { province: `%${province}%` });
    if (examType) qb.andWhere("p.examType ILIKE :examType", { examType: `%${examType}%` });
    if (search) {
      qb.andWhere("(p.subjectNameRaw ILIKE :search OR p.sourceUrl ILIKE :search)", { search: `%${search}%` });
    }

    const take = parseInt(limit || "50");
    const skip = parseInt(offset || "0");
    qb.orderBy("p.year", "DESC").addOrderBy("p.grade", "DESC").take(take).skip(skip);

    const [items, total] = await qb.getManyAndCount();
    return {
      items: items.map((p) => ({
        id: p.id,
        grade: p.grade,
        subject: p.subjectNameRaw,
        subjectCode: p.subjectCode,
        year: p.year,
        examType: p.examType,
        province: p.province,
        paperNumber: p.paperNumber,
        documentType: p.documentType,
        language: p.language,
        status: p.status,
        hasOcr: !!p.ocrText,
        sourceUrl: p.sourceUrl,
        fileSizeBytes: p.fileSizeBytes,
        pageCount: p.pageCount,
        createdAt: p.createdAt,
      })),
      total,
    };
  }

  @Get("stats")
  async stats() {
    const total = await this.paperRepo.count();
    const byGrade = await this.paperRepo
      .createQueryBuilder("p").select("p.grade", "grade").addSelect("COUNT(*)", "count")
      .groupBy("p.grade").orderBy("p.grade").getRawMany();
    const bySubject = await this.paperRepo
      .createQueryBuilder("p").select("p.subjectNameRaw", "subject").addSelect("COUNT(*)", "count")
      .groupBy("p.subjectNameRaw").orderBy("count", "DESC").limit(20).getRawMany();
    const byYear = await this.paperRepo
      .createQueryBuilder("p").select("p.year", "year").addSelect("COUNT(*)", "count")
      .groupBy("p.year").orderBy("p.year", "DESC").getRawMany();

    return { total, byGrade, bySubject, byYear };
  }

  @Get("harvested")
  async listHarvested(
    @Query("grade") grade?: string,
    @Query("subject") subject?: string,
    @Query("year") year?: string,
    @Query("province") province?: string,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string,
  ) {
    const qb = this.itemRepo.createQueryBuilder("i");

    if (grade) qb.andWhere("i.grade = :grade", { grade: parseInt(grade) });
    if (subject) qb.andWhere("i.subjectName ILIKE :subject", { subject: `%${subject}%` });
    if (year) qb.andWhere("i.year = :year", { year: parseInt(year) });
    if (province) qb.andWhere("i.province ILIKE :province", { province: `%${province}%` });

    const take = parseInt(limit || "50");
    const skip = parseInt(offset || "0");
    qb.orderBy("i.year", "DESC").addOrderBy("i.grade", "DESC").take(take).skip(skip);

    const [items, total] = await qb.getManyAndCount();
    return {
      items: items.map((i) => ({
        id: i.id,
        grade: i.grade,
        subject: i.subjectName,
        subjectCode: i.subjectCode,
        year: i.year,
        examType: i.examType,
        province: i.province,
        paperNumber: i.paperNumber,
        itemType: i.itemType,
        title: i.title,
        hasOcr: !!i.ocrText,
        downloadCount: i.downloadCount,
        status: i.status,
        createdAt: i.harvestedAt,
      })),
      total,
    };
  }

  @Get(":id")
  async findOne(@Param("id") id: string) {
    const numId = parseInt(id);
    if (!isNaN(numId)) {
      const paper = await this.paperRepo.findOne({ where: { id: numId } });
      if (paper) {
        return {
          id: paper.id,
          grade: paper.grade,
          subject: paper.subjectNameRaw,
          subjectCode: paper.subjectCode,
          year: paper.year,
          examType: paper.examType,
          province: paper.province,
          paperNumber: paper.paperNumber,
          documentType: paper.documentType,
          language: paper.language,
          status: paper.status,
          ocrText: paper.ocrText || null,
          sourceUrl: paper.sourceUrl,
          storagePath: paper.storagePath,
          fileSizeBytes: paper.fileSizeBytes,
          pageCount: paper.pageCount,
          errorMessage: paper.errorMessage,
          createdAt: paper.createdAt,
        };
      }
    }

    const item = await this.itemRepo.findOne({ where: { id } });
    if (item) {
      return {
        id: item.id,
        grade: item.grade,
        subject: item.subjectName,
        subjectCode: item.subjectCode,
        year: item.year,
        examType: item.examType,
        province: item.province,
        paperNumber: item.paperNumber,
        itemType: item.itemType,
        title: item.title,
        ocrText: item.ocrText || null,
        sourceUrl: item.sourceUrl,
        downloadUrl: item.downloadUrl,
        fileSizeBytes: item.fileSizeBytes,
        pageCount: item.pageCount,
        downloadCount: item.downloadCount,
        status: item.status,
        createdAt: item.harvestedAt,
      };
    }

    return null;
  }
}
