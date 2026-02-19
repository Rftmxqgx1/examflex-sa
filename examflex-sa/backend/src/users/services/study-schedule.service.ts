import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { 
  StudySchedule, 
  StudyReminder, 
  UserPaperProgress, 
  ProfileCompleteness,
  ReminderType,
  ReminderStatus,
  PaperStatus,
  ScheduleFrequency 
} from '../entities/study-schedule.entity';

@Injectable()
export class StudyScheduleService {
  private readonly logger = new Logger(StudyScheduleService.name);

  constructor(
    @InjectRepository(StudySchedule)
    private scheduleRepository: Repository<StudySchedule>,
    @InjectRepository(StudyReminder)
    private reminderRepository: Repository<StudyReminder>,
    @InjectRepository(UserPaperProgress)
    private paperProgressRepository: Repository<UserPaperProgress>,
    @InjectRepository(ProfileCompleteness)
    private profileCompletenessRepository: Repository<ProfileCompleteness>,
  ) {}

  async createSchedule(userId: string, data: Partial<StudySchedule>): Promise<StudySchedule> {
    const schedule = this.scheduleRepository.create({
      ...data,
      userId,
      nextStudyDate: this.calculateNextStudyDate(data.frequency, data.preferredTime),
    });
    
    const saved = await this.scheduleRepository.save(schedule);
    await this.generateReminders(saved);
    
    return saved;
  }

  async getUserSchedules(userId: string): Promise<StudySchedule[]> {
    return this.scheduleRepository.find({
      where: { userId, isActive: true },
      order: { nextStudyDate: 'ASC' },
    });
  }

  async updateSchedule(scheduleId: string, userId: string, data: Partial<StudySchedule>): Promise<StudySchedule> {
    await this.scheduleRepository.update(
      { id: scheduleId, userId },
      data,
    );
    
    const schedule = await this.scheduleRepository.findOne({
      where: { id: scheduleId },
    });
    
    if (data.frequency || data.preferredTime) {
      schedule.nextStudyDate = this.calculateNextStudyDate(
        data.frequency || schedule.frequency, 
        data.preferredTime || schedule.preferredTime
      );
      await this.scheduleRepository.save(schedule);
      await this.generateReminders(schedule);
    }
    
    return schedule;
  }

  async deleteSchedule(scheduleId: string, userId: string): Promise<void> {
    await this.scheduleRepository.update(
      { id: scheduleId, userId },
      { isActive: false },
    );
  }

  async getTodayReminders(userId: string): Promise<StudyReminder[]> {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    return this.reminderRepository.find({
      where: {
        userId,
        scheduledFor: LessThanOrEqual(today),
        status: ReminderStatus.PENDING,
      },
      order: { scheduledFor: 'ASC' },
    });
  }

  async completeReminder(reminderId: string, userId: string): Promise<void> {
    const schedule = await this.scheduleRepository.findOne({
      where: { id: reminderId },
    });

    await this.reminderRepository.update(
      { id: reminderId, userId },
      { 
        status: ReminderStatus.COMPLETED,
        completedAt: new Date(),
      },
    );

    if (schedule) {
      schedule.completedSessions += 1;
      schedule.totalMinutesStudied += schedule.durationMinutes;
      schedule.nextStudyDate = this.calculateNextStudyDate(
        schedule.frequency, 
        schedule.preferredTime
      );
      await this.scheduleRepository.save(schedule);
    }
  }

  async startPaper(paperId: string, userId: string, totalQuestions: number, subject: string, examPeriod: string): Promise<UserPaperProgress> {
    let progress = await this.paperProgressRepository.findOne({
      where: { userId, paperId },
    });

    if (!progress) {
      progress = this.paperProgressRepository.create({
        userId,
        paperId,
        subject,
        examPeriod,
        totalQuestions,
        status: PaperStatus.IN_PROGRESS,
        startedAt: new Date(),
        answers: {},
      });
    } else {
      progress.status = PaperStatus.IN_PROGRESS;
      progress.startedAt = new Date();
    }

    return this.paperProgressRepository.save(progress);
  }

  async updatePaperAnswer(
    progressId: string,
    userId: string,
    questionId: string,
    answer: {
      userAnswer: string;
      isCorrect: boolean;
      score: number;
      timeTaken: number;
    }
  ): Promise<UserPaperProgress> {
    const progress = await this.paperProgressRepository.findOne({
      where: { id: progressId, userId },
    });

    if (!progress) {
      throw new Error('Paper progress not found');
    }

    progress.answers = progress.answers || {};
    progress.answers[questionId] = { questionId, ...answer };
    progress.questionsAnswered = Object.keys(progress.answers).length;
    progress.lastQuestionAt = new Date();

    if (answer.isCorrect) {
      progress.correctAnswers += 1;
    }
    progress.earnedMarks += answer.score;
    progress.timeSpentSeconds += answer.timeTaken;

    if (progress.questionsAnswered >= progress.totalQuestions) {
      progress.status = PaperStatus.COMPLETED;
      progress.completedAt = new Date();
    } else if (progress.questionsAnswered > 0) {
      progress.status = PaperStatus.IN_PROGRESS;
    }

    return this.paperProgressRepository.save(progress);
  }

  async getPaperProgress(userId: string, paperId: string): Promise<UserPaperProgress | null> {
    return this.paperProgressRepository.findOne({
      where: { userId, paperId },
    });
  }

  async getUserPaperHistory(userId: string, subject?: string): Promise<UserPaperProgress[]> {
    const query = this.paperProgressRepository
      .createQueryBuilder('progress')
      .where('progress.userId = :userId', { userId });

    if (subject) {
      query.andWhere('progress.subject = :subject', { subject });
    }

    return query.orderBy('progress.createdAt', 'DESC').getMany();
  }

  async getIncompletePapers(userId: string): Promise<UserPaperProgress[]> {
    return this.paperProgressRepository.find({
      where: { 
        userId,
        status: PaperStatus.IN_PROGRESS,
      },
      order: { lastQuestionAt: 'DESC' },
    });
  }

  async updateProfileCompleteness(userId: string, profileData: {
    firstName?: string;
    lastName?: string;
    province?: string;
    selectedSubjects?: string[];
    subscriptionTier?: string;
    gradeType?: string;
    currentExamPeriod?: string;
    hasActiveSchedule?: boolean;
  }): Promise<ProfileCompleteness> {
    let completeness = await this.profileCompletenessRepository.findOne({
      where: { userId },
    });

    if (!completeness) {
      completeness = this.profileCompletenessRepository.create({ userId });
    }

    completeness.namePercentage = (profileData.firstName && profileData.lastName) ? 100 : 0;
    completeness.regionPercentage = profileData.province ? 100 : 0;
    completeness.subjectsPercentage = (profileData.selectedSubjects?.length || 0) > 0 ? 100 : 0;
    completeness.tierPercentage = profileData.subscriptionTier ? 100 : 0;
    completeness.gradeTypePercentage = profileData.gradeType ? 100 : 0;
    completeness.examPeriodPercentage = profileData.currentExamPeriod ? 100 : 0;
    completeness.schedulePercentage = profileData.hasActiveSchedule ? 100 : 0;

    completeness.overallPercentage = 
      (completeness.namePercentage * 0.1) +
      (completeness.regionPercentage * 0.1) +
      (completeness.subjectsPercentage * 0.2) +
      (completeness.tierPercentage * 0.15) +
      (completeness.gradeTypePercentage * 0.15) +
      (completeness.examPeriodPercentage * 0.15) +
      (completeness.schedulePercentage * 0.15);

    if (completeness.overallPercentage >= 80 && !completeness.completedAt) {
      completeness.completedAt = new Date();
    }

    return this.profileCompletenessRepository.save(completeness);
  }

  async getProfileCompleteness(userId: string): Promise<ProfileCompleteness | null> {
    return this.profileCompletenessRepository.findOne({
      where: { userId },
    });
  }

  private calculateNextStudyDate(frequency: ScheduleFrequency, preferredTime?: string): Date {
    const now = new Date();
    let nextDate = new Date(now);

    switch (frequency) {
      case ScheduleFrequency.DAILY:
        nextDate.setDate(nextDate.getDate() + 1);
        break;
      case ScheduleFrequency.WEEKDAYS:
        do {
          nextDate.setDate(nextDate.getDate() + 1);
        } while (nextDate.getDay() === 0 || nextDate.getDay() === 6);
        break;
      case ScheduleFrequency.WEEKENDS:
        do {
          nextDate.setDate(nextDate.getDate() + 1);
        } while (nextDate.getDay() !== 0 && nextDate.getDay() !== 6);
        break;
    }

    if (preferredTime) {
      const [hours, minutes] = preferredTime.split(':').map(Number);
      nextDate.setHours(hours, minutes, 0, 0);
    } else {
      nextDate.setHours(18, 0, 0, 0);
    }

    return nextDate;
  }

  private async generateReminders(schedule: StudySchedule): Promise<void> {
    await this.reminderRepository.delete({
      scheduleId: schedule.id,
      status: ReminderStatus.PENDING,
    });

    const reminderTimes = [7, 18];
    
    for (const hour of reminderTimes) {
      const reminder = this.reminderRepository.create({
        userId: schedule.userId,
        scheduleId: schedule.id,
        type: ReminderType.QUIZ,
        subject: schedule.subject,
        scheduledFor: new Date(schedule.nextStudyDate.getTime() - hour * 60 * 60 * 1000),
        status: ReminderStatus.PENDING,
        title: `Time to study ${schedule.subject}! 📚`,
        message: `Your ${schedule.subject} session is coming up. Let's crush those questions! ⚡`,
      });
      
      await this.reminderRepository.save(reminder);
    }
  }
}
