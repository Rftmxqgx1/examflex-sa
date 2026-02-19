import { Controller, Get, Put, Post, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IsString, IsOptional } from 'class-validator';

class UpdateProfileDto {
  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsString()
  @IsOptional()
  province?: string;
}

class AddSubjectDto {
  @IsString()
  subjectName: string;
}

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  async getProfile(@Request() req: any) {
    const { password, ...user } = req.user;
    return user;
  }

  @Put('profile')
  async updateProfile(@Request() req: any, @Body() updateDto: UpdateProfileDto) {
    return this.usersService.updateProfile(req.user.id, updateDto);
  }

  @Get('subjects')
  async getSubjects(@Request() req: any) {
    return this.usersService.getSubjects(req.user.id);
  }

  @Post('subjects')
  async addSubject(@Request() req: any, @Body() dto: AddSubjectDto) {
    return this.usersService.addSubject(req.user.id, dto.subjectName);
  }

  @Delete('subjects/:id')
  async removeSubject(@Request() req: any, @Param('id') id: string) {
    return this.usersService.removeSubject(req.user.id, id);
  }
}
