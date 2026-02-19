import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity("question_attempts")
export class QuestionAttempt {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "attempt_id" })
  attemptId: string;

  @Column({ name: "question_id" })
  questionId: string;

  @Column({ name: "user_answer", nullable: true })
  userAnswer: string;

  @Column({ name: "correct_answer", nullable: true })
  correctAnswer: string;

  @Column({ name: "is_correct", nullable: true })
  isCorrect: boolean;

  @Column({ name: "marks_earned", nullable: true })
  marksEarned: number;

  @Column({ name: "time_taken", nullable: true })
  timeTaken: number;
}
