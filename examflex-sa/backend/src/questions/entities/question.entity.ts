import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from "typeorm";

@Entity("questions")
export class Question {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "paper_id", nullable: true })
  paperId: string;

  @Column({ name: "question_text", type: "text" })
  questionText: string;

  @Column({ name: "question_number", nullable: true })
  questionNumber: number;

  @Column({ default: 1 })
  marks: number;

  @Column({ nullable: true })
  difficulty: string;

  @Column()
  subject: string;

  @Column({ nullable: true })
  topic: string;

  @Column({ nullable: true })
  subtopic: string;

  @Column({ name: "correct_answer", nullable: true })
  correctAnswer: string;

  @Column({ name: "answer_explanation", type: "text", nullable: true })
  answerExplanation: string;

  @Column({ type: "text", array: true, nullable: true })
  options: string[];

  @Column({ name: "correct_option_index", nullable: true })
  correctOptionIndex: number;

  @Column({ name: "has_diagram", default: false })
  hasDiagram: boolean;

  @Column({ name: "diagram_url", nullable: true })
  diagramUrl: string;

  @Column({ nullable: true })
  year: number;

  @Column({ nullable: true })
  province: string;

  @Column({ name: "elo_rating", default: 1000 })
  eloRating: number;

  @Column({ name: "times_answered", default: 0 })
  timesAnswered: number;

  @Column({ name: "times_correct", default: 0 })
  timesCorrect: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}
