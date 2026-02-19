import { Entity, PrimaryGeneratedColumn, Column, Index, UpdateDateColumn } from 'typeorm';

@Entity('user_skill_ratings')
@Index(['userId', 'subject'], { unique: true })
export class UserSkillRating {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  userId: string;

  @Column()
  subject: string;

  @Column({ type: 'float', default: 1000 })
  skillRating: number;

  @Column({ type: 'int', default: 0 })
  totalQuestions: number;

  @Column({ type: 'int', default: 0 })
  correctAnswers: number;

  @UpdateDateColumn()
  updatedAt: Date;
}
