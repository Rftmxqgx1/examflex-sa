import { Entity, PrimaryGeneratedColumn, Column, Index, CreateDateColumn, UpdateDateColumn } from "typeorm";

export enum FeedbackType {
  PAPER = "paper",
  TUTOR = "tutor",
  PLATFORM = "platform",
  GENERAL = "general",
}

@Entity("feedback")
export class Feedback {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Index()
  @Column()
  userId: string;

  @Column({ type: "enum", enum: FeedbackType })
  type: FeedbackType;

  @Column({ nullable: true })
  subjectCode: string | null;

  @Column({ nullable: true })
  paperId: string | null;

  @Column({ type: "int", nullable: true })
  rating: number | null;

  @Column({ type: "text" })
  comment: string;

  @Column({ default: false })
  isResolved: boolean;

  @Column({ type: "text", nullable: true })
  adminNotes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
