import {
  IsString,
  IsOptional,
  IsInt,
  IsUrl,
  IsIn,
  IsObject,
  Min,
  Max,
} from "class-validator";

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

export const REPORT_TYPES: ReportType[] = [
  "national_results",
  "provincial_results",
  "subject_report",
  "school_report",
  "timetable",
  "circular",
  "diagnostic_report",
  "policy",
  "other",
];

export class IngestReportDto {
  @IsIn(REPORT_TYPES)
  reportType: ReportType;

  @IsString()
  department: string;

  @IsInt()
  @Min(2000)
  @Max(2100)
  academicYear: number;

  @IsOptional()
  @IsString()
  examType?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(12)
  grade?: number;

  @IsOptional()
  @IsString()
  subjectCode?: string;

  @IsOptional()
  @IsString()
  province?: string;

  @IsString()
  title: string;

  @IsUrl()
  sourceUrl: string;

  /** Pre-computed SHA-256 of the source document. */
  @IsString()
  documentHash: string;

  @IsOptional()
  publishedAt?: string;

  @IsOptional()
  @IsObject()
  summary?: Record<string, any>;

  @IsOptional()
  @IsString()
  rawText?: string;

  @IsOptional()
  @IsString()
  ingestedBy?: string;
}

export class ReportFilterDto {
  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @IsIn(REPORT_TYPES)
  reportType?: ReportType;

  @IsOptional()
  @IsInt()
  academicYear?: number;

  @IsOptional()
  @IsString()
  examType?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(12)
  grade?: number;

  @IsOptional()
  @IsString()
  subjectCode?: string;

  @IsOptional()
  @IsString()
  province?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  offset?: number;
}

export class RelevantReportsDto {
  @IsInt()
  @Min(1)
  @Max(12)
  grade: number;

  @IsOptional()
  @IsString()
  subjectCode?: string;

  @IsOptional()
  @IsString()
  province?: string;

  @IsOptional()
  @IsString()
  examType?: string;

  @IsOptional()
  @IsInt()
  academicYear?: number;
}
