import { Injectable, Logger, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, MoreThanOrEqual } from "typeorm";
import * as crypto from "crypto";
import { OfficialReport } from "./entities/official-report.entity";
import {
  IngestReportDto,
  ReportFilterDto,
  RelevantReportsDto,
} from "./dto/report.dto";

export interface VerifyResult {
  ok: boolean;
  recordHash: string;
  computedHash: string;
  reason?: string;
}

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    @InjectRepository(OfficialReport)
    private readonly repo: Repository<OfficialReport>,
  ) {}

  /* ── Ingest (create-only; never updates content) ── */

  async ingest(dto: IngestReportDto): Promise<OfficialReport> {
    const seriesKey = `${dto.department}|${dto.reportType}`;

    // Idempotency: same source document in the same series is ingested once.
    const duplicate = await this.repo.findOne({
      where: { seriesKey, documentHash: dto.documentHash },
    });
    if (duplicate) {
      this.logger.log(`Skipping duplicate report (documentHash ${dto.documentHash.slice(0, 12)}…)`);
      return duplicate;
    }

    const prev = await this.repo.findOne({
      where: { seriesKey },
      order: { ingestedAt: "DESC" },
    });

    const report = this.repo.create({
      reportType: dto.reportType,
      department: dto.department,
      academicYear: dto.academicYear,
      examType: dto.examType ?? null,
      grade: dto.grade ?? null,
      subjectCode: dto.subjectCode ?? null,
      province: dto.province ?? null,
      title: dto.title,
      sourceUrl: dto.sourceUrl,
      documentHash: dto.documentHash,
      publishedAt: dto.publishedAt ? new Date(dto.publishedAt) : null,
      seriesKey,
      prevHash: prev ? prev.recordHash : null,
      summary: dto.summary ?? {},
      rawText: dto.rawText ?? null,
      status: "published",
      ingestedBy: dto.ingestedBy ?? null,
    } as any) as unknown as OfficialReport;
    report.recordHash = this.hashRecord(report.canonicalContent());

    return this.repo.save(report);
  }

  /* ── Tamper-evidence verification ── */

  async verify(id: string): Promise<VerifyResult> {
    const report = await this.repo.findOneOrFail({ where: { id } });
    const computed = this.hashRecord(report.canonicalContent());
    const ok = crypto.timingSafeEqual(
      Buffer.from(computed),
      Buffer.from(report.recordHash),
    );
    return {
      ok,
      recordHash: report.recordHash,
      computedHash: computed,
      reason: ok ? undefined : "recordHash mismatch — content was altered",
    };
  }

  async verifySeries(seriesKey: string): Promise<{ ok: boolean; chain: { id: string; ok: boolean }[] }> {
    const reports = await this.repo.find({
      where: { seriesKey },
      order: { ingestedAt: "ASC" },
    });
    const chain: { id: string; ok: boolean }[] = [];
    let prevHash: string | null = null;
    let ok = true;

    for (const r of reports) {
      const computed = this.hashRecord(r.canonicalContent());
      const hashOk = computed === r.recordHash;
      const linkOk = r.prevHash === prevHash;
      const recordOk = hashOk && linkOk;
      ok = ok && recordOk;
      chain.push({ id: r.id, ok: recordOk });
      prevHash = r.recordHash;
    }

    return { ok, chain };
  }

  /* ── Reads ── */

  async find(filter: ReportFilterDto): Promise<{ reports: OfficialReport[]; total: number }> {
    const where: any = {};
    if (filter.department) where.department = filter.department;
    if (filter.reportType) where.reportType = filter.reportType;
    if (filter.academicYear) where.academicYear = filter.academicYear;
    if (filter.examType) where.examType = filter.examType;
    if (filter.grade) where.grade = filter.grade;
    if (filter.subjectCode) where.subjectCode = filter.subjectCode;
    if (filter.province) where.province = filter.province;

    const [reports, total] = await Promise.all([
      this.repo.find({
        where,
        order: { academicYear: "DESC", ingestedAt: "DESC" },
        take: filter.limit || 50,
        skip: filter.offset || 0,
      }),
      this.repo.count({ where }),
    ]);
    return { reports, total };
  }

  async findOne(id: string): Promise<OfficialReport> {
    return this.repo.findOneOrFail({ where: { id } });
  }

  /**
   * Surface the official reports most relevant to a student's exam-prep
   * context. This is how immutable DBE data is woven into the workflow:
   * a student preparing for a subject sees the authoritative results,
   * reports and circulars for their grade/province/exam period.
   */
  async findRelevant(dto: RelevantReportsDto): Promise<OfficialReport[]> {
    const year = dto.academicYear ?? new Date().getFullYear();
    const qb = this.repo
      .createQueryBuilder("r")
      .where("r.academicYear <= :year", { year })
      .andWhere(
        new Array<string>()
          .concat(
            "(r.grade IS NULL OR r.grade = :grade)",
            "(r.province IS NULL OR r.province = :province OR r.department = :department)",
            "(r.subjectCode IS NULL OR r.subjectCode = :subjectCode)",
            "(r.examType IS NULL OR r.examType = :examType)",
          )
          .join(" AND "),
        {
          grade: dto.grade,
          province: dto.province ?? "",
          department: dto.province ?? "",
          subjectCode: dto.subjectCode ?? "",
          examType: dto.examType ?? "",
        },
      )
      .orderBy("r.academicYear", "DESC")
      .addOrderBy("r.ingestedAt", "DESC")
      .take(25);

    return qb.getMany();
  }

  /** Formatted context block for the AI tutor to reference an official report. */
  async getContext(reportId: string): Promise<string> {
    const r = await this.findOne(reportId);
    const lines = [
      `OFFICIAL REPORT (${r.department}, ${r.reportType}, ${r.academicYear})`,
      `Title: ${r.title}`,
    ];
    if (r.examType) lines.push(`Exam period: ${r.examType}`);
    if (r.grade) lines.push(`Grade: ${r.grade}`);
    if (r.subjectCode) lines.push(`Subject: ${r.subjectCode}`);
    if (r.province) lines.push(`Province: ${r.province}`);
    if (r.summary && Object.keys(r.summary).length) {
      lines.push("Key figures: " + JSON.stringify(r.summary));
    }
    if (r.rawText) {
      lines.push("Excerpt:");
      lines.push(r.rawText.slice(0, 2000));
    }
    return lines.join("\n");
  }

  private hashRecord(canonical: string): string {
    return crypto.createHash("sha256").update(canonical).digest("hex");
  }
}
