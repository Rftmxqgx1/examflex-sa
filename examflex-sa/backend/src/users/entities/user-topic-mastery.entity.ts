import { Entity, PrimaryGeneratedColumn, Column, Index, UpdateDateColumn } from 'typeorm';

@Entity('user_topic_mastery')
@Index(['userId', 'subject', 'topic'], { unique: true })
export class UserTopicMastery {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  userId: string;

  @Column()
  subject: string;

  @Column()
  topic: string;

  @Column({ type: 'float', default: 0 })
  masteryScore: number;

  @Column({ type: 'float', default: 0 })
  confidence: number;

  @Column({ type: 'int', default: 0 })
  attempts: number;

  @Column({ type: 'int', default: 0 })
  correctCount: number;

  @Column({ type: 'float', default: 60 })
  averageTimeSeconds: number;

  @UpdateDateColumn()
  updatedAt: Date;
}
