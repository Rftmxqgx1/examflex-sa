import {
  IsString,
  IsInt,
  IsOptional,
  IsIn,
  IsObject,
  Min,
  Max,
} from "class-validator";

export class CreatePaperDto {
  @IsString()
  title: string;

  @IsString()
  subjectCode: string;

  @IsInt()
  @Min(1)
  @Max(12)
  grade: number;

  @IsInt()
  year: number;

  @IsString()
  @IsIn(["march", "june", "mock", "november", "supplementary"])
  examType: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  paperNumber?: number;

  @IsOptional()
  @IsInt()
  totalMarks?: number;

  @IsOptional()
  @IsInt()
  duration?: number;

  @IsOptional()
  @IsString()
  fileUrl?: string;

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsString()
  province?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsString()
  checksum?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
