import { IsString, IsInt, IsArray, IsEmail, IsOptional, Min, Max } from "class-validator";

export class UpdateStudentProfileDto {
  @IsOptional()
  @IsString()
  fullName?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(12)
  grade?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  subjects?: string[];

  @IsOptional()
  @IsString()
  interests?: string;

  @IsOptional()
  @IsString()
  futureStudies?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsEmail()
  parentEmail?: string;
}
