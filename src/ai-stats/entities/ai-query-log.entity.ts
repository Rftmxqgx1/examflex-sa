import { Entity, PrimaryGeneratedColumn, Column, Index, CreateDateColumn, UpdateDateColumn } from "typeorm";

@Entity("ai_query_logs")
export class AiQueryLog {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Index()
  @Column({ nullable: true })
  userId: string | null;

  @Column({ nullable: true })
  sessionId: string | null;

  @Column({ type: "text" })
  queryText: string;

  @Column({ type: "text", nullable: true })
  responseText: string | null;

  @Column({ nullable: true })
  language: string | null;

  @Column({ type: "int", nullable: true })
  responseTimeMs: number | null;

  @Column({ type: "int", default: 0 })
  tokensUsed: number;

  @Column({ nullable: true })
  modelUsed: string | null;

  @Column({ nullable: true })
  subjectCode: string | null;

  @Column({ type: "simple-json", nullable: true })
  topics: string[] | null;

  @Column({ default: true })
  success: boolean;

  @Column({ type: "text", nullable: true })
  errorMessage: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
