import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

export enum AuditAction {
  LOGIN = 'LOGIN',
  LOGIN_FAILED = 'LOGIN_FAILED',
  LOGOUT = 'LOGOUT',
  QUIZ_START = 'QUIZ_START',
  QUIZ_SUBMIT = 'QUIZ_SUBMIT',
  SUBJECT_ADD = 'SUBJECT_ADD',
  SUBJECT_REMOVE = 'SUBJECT_REMOVE',
  PROFILE_UPDATE = 'PROFILE_UPDATE',
  SCRAPER_RUN = 'SCRAPER_RUN',
  QUESTION_VIEW = 'QUESTION_VIEW',
}

@Entity('audit_logs')
@Index(['userId'])
@Index(['action'])
@Index(['createdAt'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  userId: string;

  @Column({
    type: 'enum',
    enum: AuditAction,
  })
  action: AuditAction;

  @Column({ nullable: true })
  endpoint: string;

  @Column({ nullable: true })
  ipAddress: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @Column({ default: true })
  success: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
