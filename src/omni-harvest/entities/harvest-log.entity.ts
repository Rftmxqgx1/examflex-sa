import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, ManyToOne, JoinColumn } from "typeorm";
import { HarvestJob } from "./harvest-job.entity";

export type LogLevel = "info" | "warn" | "error" | "debug";
export type LogCategory = "discovery" | "download" | "parse" | "storage" | "validation" | "enrichment" | "system";

@Entity("oh_logs")
@Index(["jobId"])
@Index(["category", "level"])
@Index(["createdAt"])
export class HarvestLog {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  jobId: string;

  @ManyToOne(() => HarvestJob, { onDelete: "CASCADE" })
  @JoinColumn({ name: "jobId" })
  job: HarvestJob;

  @Column({ length: 20, default: "info" })
  level: LogLevel;

  @Column({ length: 30, default: "system" })
  category: LogCategory;

  @Column({ length: 500 })
  message: string;

  @Column({ type: "jsonb", nullable: true })
  context: Record<string, any>;

  @Column({ type: "text", nullable: true })
  stackTrace: string;

  @CreateDateColumn()
  createdAt: Date;
}
