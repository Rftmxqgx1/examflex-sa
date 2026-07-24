import {
  IsString, IsOptional, IsIn, IsInt, Min, Max, IsUUID, IsBoolean, IsArray,
} from "class-validator";

export class StartTutorialDto {
  @IsString()
  subject: string;

  @IsOptional()
  @IsString()
  subjectCode?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(12)
  grade?: number;

  @IsOptional()
  @IsIn(["march", "june", "september", "november", "mock", "supplementary"])
  examType?: string;

  @IsOptional()
  @IsString()
  harvestedItemId?: string;
}

export class ChatDto {
  @IsString()
  message: string;

  @IsOptional()
  @IsBoolean()
  evaluate?: boolean;
}

export class StartWalkthroughDto {
  @IsString()
  harvestedItemId: string;

  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsString()
  subjectCode?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(12)
  grade?: number;

  @IsOptional()
  @IsIn(["march", "june", "september", "november", "mock", "supplementary"])
  examType?: string;

  /** Provide raw document text directly instead of resolving a harvested item. */
  @IsOptional()
  @IsString()
  documentText?: string;
}

export class AnswerQuestionDto {
  @IsInt()
  @Min(1)
  questionIndex: number;

  @IsString()
  answer: string;
}

export class TutorSessionFilterDto {
  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsString()
  subjectCode?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(12)
  grade?: number;
}

export class GenerateNotesDto {
  @IsString()
  content: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(12)
  grade?: number;

  @IsOptional()
  @IsString()
  subject?: string;
}
