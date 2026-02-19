import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

export enum DeviceType {
  ANDROID = 'ANDROID',
  IOS = 'IOS',
  WEB = 'WEB',
}

@Entity('device_registrations')
@Index(['userId'])
@Index(['deviceToken'], { unique: true })
export class DeviceRegistration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ unique: true })
  deviceToken: string;

  @Column({
    type: 'enum',
    enum: DeviceType,
    default: DeviceType.ANDROID,
  })
  deviceType: DeviceType;

  @Column({ nullable: true })
  deviceName: string;

  @Column({ nullable: true })
  appVersion: string;

  @Column({ default: true })
  pushEnabled: boolean;

  @Column({ default: true })
  studyReminders: boolean;

  @Column({ nullable: true })
  reminderTime: string;

  @CreateDateColumn()
  registeredAt: Date;

  @Column({ default: true })
  isActive: boolean;
}

@Entity('offline_sync_queue')
@Index(['userId'])
@Index(['status'])
export class OfflineSyncQueue {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  action: string;

  @Column({ type: 'jsonb' })
  payload: Record<string, any>;

  @Column({
    type: 'enum',
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending',
  })
  status: string;

  @Column({ nullable: true })
  errorMessage: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ nullable: true })
  processedAt: Date;
}

@Entity('study_sessions')
@Index(['userId'])
@Index(['startedAt'])
export class StudySession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ nullable: true })
  paperId: string;

  @Column({ nullable: true })
  subject: string;

  @Column({ nullable: true })
  examPeriod: string;

  @Column({ default: 0 })
  questionsAnswered: number;

  @Column({ default: 0 })
  correctAnswers: number;

  @Column({ default: 0 })
  totalTimeSeconds: number;

  @Column({ default: 0 })
  score: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  startedAt: Date;

  @Column({ nullable: true })
  endedAt: Date;
}
