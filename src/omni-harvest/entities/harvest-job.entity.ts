import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from "typeorm";
import { HarvestSource } from "./harvest-source.entity";

export type JobStatus = "queued" | "running" | "completed" | "partial" | "failed" | "cancelled";
export type JobTrigger = "manual" | "scheduled" | "webhook" | "retry" | "system";

@Entity("oh_jobs")
@Index(["sourceId", "status"])
@Index(["startedAt"])
export class HarvestJob {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  sourceId: string;

  @ManyToOne(() => HarvestSource, (source) => source.jobs, { onDelete: "CASCADE" })
  @JoinColumn({ name: "sourceId" })
  source: HarvestSource;

  @Column({ length: 20, default: "manual" })
  trigger: JobTrigger;

  @Column({ length: 20, default: "queued" })
  status: JobStatus;

  @Column({ type: "jsonb", default: {} })
  scope: {
    grades?: number[];
    years?: number[];
    subjects?: string[];
    provinces?: string[];
    examTypes?: string[];
    forceRefresh?: boolean;
  };

  @Column({ default: 0 })
  itemsDiscovered: number;

  @Column({ default: 0 })
  itemsHarvested: number;

  @Column({ default: 0 })
  itemsSkipped: number;

  @Column({ default: 0 })
  itemsFailed: number;

  @Column({ default: 0 })
  itemsUpdated: number;

  @Column({ nullable: true })
  startedAt: Date;

  @Column({ nullable: true })
  completedAt: Date;

  @Column({ type: "int", nullable: true })
  durationSeconds: number;

  @Column({ type: "text", nullable: true })
  errorMessage: string;

  @Column({ type: "jsonb", nullable: true })
  summary: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;
}
