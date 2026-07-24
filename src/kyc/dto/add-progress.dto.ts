import { IsString, IsInt, IsNumber, IsOptional, Min, Max, IsDateString } from "class-validator";

export class AddProgressDto {
  @IsString()
  subjectCode: string;

  @IsInt()
  @Min(0)
  topicsCompleted: number;

  @IsInt()
  @Min(1)
  totalTopics: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  quizScore?: number;

  @IsDateString()
  weekStart: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
