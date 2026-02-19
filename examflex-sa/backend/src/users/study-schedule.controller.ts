import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { StudyScheduleService } from './services/study-schedule.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

class CreateScheduleDto {
  subject: string;
  topic?: string;
  frequency?: string;
  durationMinutes?: number;
  questionsPerSession?: number;
  preferredTime?: string;
  remindersEnabled?: boolean;
}

class UpdateAnswerDto {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  score: number;
  timeTaken: number;
}

@Controller('study')
@UseGuards(JwtAuthGuard)
export class StudyScheduleController {
  constructor(private readonly scheduleService: StudyScheduleService) {}

  @Get('schedules')
  async getSchedules(@Request() req: any) {
    return this.scheduleService.getUserSchedules(req.user.id);
  }

  @Post('schedules')
  async createSchedule(@Request() req: any, @Body() dto: CreateScheduleDto) {
    return this.scheduleService.createSchedule(req.user.id, dto as any);
  }

  @Put('schedules/:id')
  async updateSchedule(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: Partial<CreateScheduleDto>,
  ) {
    return this.scheduleService.updateSchedule(id, req.user.id, dto as any);
  }

  @Delete('schedules/:id')
  async deleteSchedule(@Request() req: any, @Param('id') id: string) {
    return this.scheduleService.deleteSchedule(id, req.user.id);
  }

  @Get('reminders/today')
  async getTodayReminders(@Request() req: any) {
    return this.scheduleService.getTodayReminders(req.user.id);
  }

  @Post('reminders/:id/complete')
  async completeReminder(@Request() req: any, @Param('id') id: string) {
    return this.scheduleService.completeReminder(id, req.user.id);
  }

  @Get('papers/incomplete')
  async getIncompletePapers(@Request() req: any) {
    return this.scheduleService.getIncompletePapers(req.user.id);
  }

  @Get('papers/:paperId')
  async getPaperProgress(@Request() req: any, @Param('paperId') paperId: string) {
    return this.scheduleService.getPaperProgress(req.user.id, paperId);
  }

  @Post('papers/:paperId/start')
  async startPaper(
    @Request() req: any,
    @Param('paperId') paperId: string,
    @Body() dto: { totalQuestions: number; subject: string; examPeriod: string },
  ) {
    return this.scheduleService.startPaper(paperId, req.user.id, dto.totalQuestions, dto.subject, dto.examPeriod);
  }

  @Put('papers/:progressId/answer')
  async updateAnswer(
    @Request() req: any,
    @Param('progressId') progressId: string,
    @Body() dto: UpdateAnswerDto,
  ) {
    return this.scheduleService.updatePaperAnswer(progressId, req.user.id, dto.questionId, dto as any);
  }

  @Get('papers/history')
  async getPaperHistory(@Request() req: any, @Query('subject') subject?: string) {
    return this.scheduleService.getUserPaperHistory(req.user.id, subject);
  }

  @Get('profile/completeness')
  async getProfileCompleteness(@Request() req: any) {
    return this.scheduleService.getProfileCompleteness(req.user.id);
  }

  @Post('profile/completeness')
  async updateProfileCompleteness(
    @Request() req: any,
    @Body() dto: {
      firstName?: string;
      lastName?: string;
      province?: string;
      selectedSubjects?: string[];
      subscriptionTier?: string;
      gradeType?: string;
      currentExamPeriod?: string;
    },
  ) {
    return this.scheduleService.updateProfileCompleteness(req.user.id, dto);
  }
}
