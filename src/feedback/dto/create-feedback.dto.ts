import { IsString, IsInt, IsEnum, IsOptional, IsNotEmpty, Min, Max } from "class-validator";
import { FeedbackType } from "../entities/feedback.entity";

export class CreateFeedbackDto {
  @IsEnum(FeedbackType)
  type: FeedbackType;

  @IsOptional()
  @IsString()
  subjectCode?: string;

  @IsOptional()
  @IsString()
  paperId?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @IsString()
  @IsNotEmpty()
  comment: string;
}
