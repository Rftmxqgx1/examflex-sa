import { IsEmail, IsString, MinLength, MaxLength, IsOptional, IsIn, Min, Max } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  @IsOptional()
  @Min(1)
  @Max(12)
  grade?: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  province?: string;

  @IsOptional()
  @IsIn(['en', 'af', 'zu', 'xh', 'st', 'tn', 'nso', 'ts'])
  preferredLanguage?: string;
}
