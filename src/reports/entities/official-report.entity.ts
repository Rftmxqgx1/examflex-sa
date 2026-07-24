import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from "typeorm";

export type ReportType =
  | "national_results"
  | "provincial_results"
  | "subject_report"
  | "school_report"
  | "timetable"
  | "circular"
  | "diagnostic_report"
  | "policy"
  | "other";

/**
 * OfficialReport — an immutable, tamper-evident record of a Department of
 * Basic Education (or provincial education department) publication.
 *
 * Immutability rules:
 *  - Content fields are written once at ingest and NEVER updated.
 *  - "Amending" a report means ingesting a NEW record into the same series;
 *    the chain (prevHash → recordHash) proves the publication order and that
 *    nothing was silently altered after the fact.
 *  - recordHash = H(prevHash + canonical content). verify() recomputes it.
 */
@Entity("official_reports")
@Index(["department", "reportType", "academicYear"])
@Index(["grade", "subjectCode", "examType"])
@Index(["seriesKey"])
@Index(["documentHash"])
export class OfficialReport {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ length: 40 })
  reportType: ReportType;

  /** Issuing authority: DBE, WCED, GDE, KZNDoE, ECDE, etc. */
  @Column({ length: 40 })
  department: string;

  @Column()
  academicYear: number;

  @Column({ length: 30, nullable: true })
  examType: string;

  @Column({ default: 0, nullable: true })
  grade: number;

  @Column({ length: 10, nullable: true })
  subjectCode: string;

  @Column({ length: 60, nullable: true })
  province: string;

  @Column({ length: 500 })
  title: string;

  /** Official source URL the report was ingested from. */
  @Column({ length: 1024 })
  sourceUrl: string;

  /** SHA-256 of the source document — proves exactly what was ingested. */
  @Column({ length: 64 })
  documentHash: string;

  /** When the department published it (may differ from ingest time). */
  @Column({ type: "timestamptz", nullable: true })
  publishedAt: Date;

  /** Series this report belongs to, e.g. "DBE|national_results". */
  @Column({ length: 120 })
  seriesKey: string;

  /** recordHash of the previous immutable report in the same series. */
  @Column({ length: 64, nullable: true })
  prevHash: string;

  /** Tamper-evidence hash of THIS record's canonical content. */
  @Column({ length: 64 })
  recordHash: string;

  /** Structured key statistics, e.g. { passRate, distinctions, candidates }. */
  @Column({ type: "jsonb", default: {} })
  summary: Record<string, any>;

  /** Full official text content (frozen). Nullable for metadata-only records. */
  @Column({ type: "text", nullable: true })
  rawText: string;

  @Column({ length: 60, default: "published" })
  status: "published";

  @Column({ length: 60, nullable: true })
  ingestedBy: string;

  @CreateDateColumn()
  ingestedAt: Date;

  /**
   * Canonical string used for hashing. Stable field order + sorted JSON so
   * the same content always produces the same hash.
   */
  canonicalContent(): string {
    const summary = this.summary || {};
    const summaryKey = Object.keys(summary).sort().reduce((acc, k) => {
      acc[k] = summary[k];
      return acc;
    }, {} as Record<string, any>);
    return [
      this.prevHash ?? "",
      this.department,
      this.reportType,
      String(this.academicYear),
      this.examType ?? "",
      this.grade != null ? String(this.grade) : "",
      this.subjectCode ?? "",
      this.province ?? "",
      this.title,
      this.documentHash,
      JSON.stringify(summaryKey),
      this.rawText ?? "",
    ].join("|");
  }
}
