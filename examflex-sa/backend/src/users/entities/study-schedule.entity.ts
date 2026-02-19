import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

export enum ScheduleFrequency {
  DAILY = 'DAILY',
  WEEKDAYS = 'WEEKDAYS',
  WEEKENDS = 'WEEKENDS',
  CUSTOM = 'CUSTOM',
}

export enum ReminderType {
  QUIZ = 'QUIZ',
  PRACTICE = 'PRACTICE',
  REVISION = 'REVISION',
  MOCK_EXAM = 'MOCK_EXAM',
}

export enum ReminderStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  COMPLETED = 'COMPLETED',
  SKIPPED = 'SKIPPED',
}

export enum PaperStatus {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  INCOMPLETE = 'INCOMPLETE',
  COMPLETED = 'COMPLETED',
}

@Entity('study_schedules')
@Index(['userId', 'subject'])
@Index(['nextStudyDate'])
export class StudySchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  subject: string;

  @Column({ nullable: true })
  topic: string;

  @Column({
    type: 'enum',
    enum: ScheduleFrequency,
    default: ScheduleFrequency.WEEKDAYS,
  })
  frequency: ScheduleFrequency;

  @Column({ type: 'simple-array', nullable: true })
  customDays: number[];

  @Column({ default: 30 })
  durationMinutes: number;

  @Column({ default: 10 })
  questionsPerSession: number;

  @Column({ nullable: true })
  preferredTime: string;

  @Column({ default: true })
  remindersEnabled: boolean;

  @Column({ nullable: true })
  nextStudyDate: Date;

  @Column({ default: 0 })
  completedSessions: number;

  @Column({ default: 0 })
  totalMinutesStudied: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('study_reminders')
@Index(['userId', 'scheduledFor'])
@Index(['status'])
export class StudyReminder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  scheduleId: string;

  @Column({
    type: 'enum',
    enum: ReminderType,
    default: ReminderType.QUIZ,
  })
  type: ReminderType;

  @Column()
  subject: string;

  @Column()
  scheduledFor: Date;

  @Column({
    type: 'enum',
    enum: ReminderStatus,
    default: ReminderStatus.PENDING,
  })
  status: ReminderStatus;

  @Column({ nullable: true })
  sentAt: Date;

  @Column({ nullable: true })
  completedAt: Date;

  @Column({ nullable: true })
  title: string;

  @Column({ nullable: true })
  message: string;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity('user_paper_progress')
@Index(['userId', 'paperId'], { unique: true })
@Index(['status'])
export class UserPaperProgress {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  paperId: string;

  @Column({ nullable: true })
  subject: string;

  @Column({ nullable: true })
  examPeriod: string;

  @Column({
    type: 'enum',
    enum: PaperStatus,
    default: PaperStatus.NOT_STARTED,
  })
  status: PaperStatus;

  @Column({ type: 'int', default: 0 })
  questionsAnswered: number;

  @Column({ type: 'int', default: 0 })
  totalQuestions: number;

  @Column({ type: 'int', default: 0 })
  correctAnswers: number;

  @Column({ type: 'int', default: 0 })
  totalMarks: number;

  @Column({ type: 'int', default: 0 })
  earnedMarks: number;

  @Column({ type: 'float', default: 0 })
  percentage: number;

  @Column({ default: 0 })
  timeSpentSeconds: number;

  @Column({ nullable: true })
  startedAt: Date;

  @Column({ nullable: true })
  completedAt: Date;

  @Column({ nullable: true })
  lastQuestionAt: Date;

  @Column({ type: 'jsonb', nullable: true })
  answers: Record<string, {
    questionId: string;
    userAnswer: string;
    isCorrect: boolean;
    score: number;
    timeTaken: number;
  }>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  getCompletionPercentage(): number {
    if (this.totalQuestions === 0) return 0;
    return (this.questionsAnswered / this.totalQuestions) * 100;
  }

  isIncomplete(): boolean {
    return this.status === PaperStatus.IN_PROGRESS && 
           this.questionsAnswered < this.totalQuestions;
  }
}

@Entity('profile_completeness')
@Index(['userId'], { unique: true })
export class ProfileCompleteness {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  userId: string;

  @Column({ type: 'float', default: 0 })
  overallPercentage: number;

  @Column({ type: 'float', default: 0 })
  namePercentage: number;

  @Column({ type: 'float', default: 0 })
  regionPercentage: number;

  @Column({ type: 'float', default: 0 })
  subjectsPercentage: number;

  @Column({ type: 'float', default: 0 })
  tierPercentage: number;

  @Column({ type: 'float', default: 0 })
  gradeTypePercentage: number;

  @Column({ type: 'float', default: 0 })
  examPeriodPercentage: number;

  @Column({ type: 'float', default: 0 })
  schedulePercentage: number;

  @Column({ nullable: true })
  completedAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
