import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from "typeorm";

@Entity("quiz_attempts")
export class QuizAttempt {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "user_id" })
  userId: string;

  @Column()
  subject: string;

  @Column({ name: "question_count" })
  questionCount: number;

  @Column({ name: "time_limit", nullable: true })
  timeLimit: number;

  @Column({ nullable: true })
  difficulty: string;

  @Column({ nullable: true })
  score: number;

  @Column({ name: "total_marks", nullable: true })
  totalMarks: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  percentage: number;

  @Column({ nullable: true })
  passed: boolean;

  @Column({ name: "started_at" })
  startedAt: Date;

  @Column({ name: "completed_at", nullable: true })
  completedAt: Date;

  @Column({ name: "time_taken", nullable: true })
  timeTaken: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}
