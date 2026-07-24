import { IsString, IsInt, IsArray, IsEmail, IsOptional, Min, Max } from "class-validator";

export class CreateStudentProfileDto {
  @IsString()
  fullName: string;

  @IsInt()
  @Min(1)
  @Max(12)
  grade: number;

  @IsArray()
  @IsString({ each: true })
  subjects: string[];

  @IsString()
  interests: string;

  @IsString()
  futureStudies: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsEmail()
  parentEmail?: string;
}
