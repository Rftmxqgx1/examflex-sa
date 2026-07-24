import { IsString, IsInt, IsBoolean, IsArray, IsOptional, Min } from "class-validator";

export class LogQueryDto {
  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsString()
  queryText: string;

  @IsOptional()
  @IsString()
  responseText?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  responseTimeMs?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  tokensUsed?: number;

  @IsOptional()
  @IsString()
  modelUsed?: string;

  @IsOptional()
  @IsString()
  subjectCode?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  topics?: string[];

  @IsOptional()
  @IsBoolean()
  success?: boolean;

  @IsOptional()
  @IsString()
  errorMessage?: string;
}
