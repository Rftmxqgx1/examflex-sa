import { IsEmail, IsString, MinLength, IsNumber, IsOptional } from "class-validator";

export class SignUpDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  school: string;

  @IsNumber()
  grade: number;

  @IsOptional()
  isYearly?: boolean;

  @IsOptional()
  @IsString()
  parentPhone?: string;
}
