import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";
import { HarvestJob } from "./harvest-job.entity";

export type SourceType = "testpapers" | "dbe" | "ieb" | "sacai" | "wced" | "ecdoe" | "gde" | "kzndoe" | "custom";
export type SourceStatus = "active" | "paused" | "error" | "deprecated";

@Entity("oh_sources")
export class HarvestSource {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ length: 50, unique: true })
  name: string;

  @Column({ length: 20, default: "custom" })
  sourceType: SourceType;

  @Column({ length: 255 })
  baseUrl: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ type: "jsonb", default: {} })
  config: Record<string, any>;

  @Column({ type: "simple-array", nullable: true })
  gradeRange: number[];

  @Column({ type: "simple-array", nullable: true })
  subjects: string[];

  @Column({ default: 1500 })
  rateLimitDelayMs: number;

  @Column({ default: 30000 })
  timeoutMs: number;

  @Column({ default: 3 })
  maxRetries: number;

  @Column({ length: 20, default: "active" })
  status: SourceStatus;

  @Column({ nullable: true })
  lastHarvestAt: Date;

  @Column({ default: 0 })
  totalItemsHarvested: number;

  @Column({ type: "text", nullable: true })
  healthCheckUrl: string;

  @OneToMany(() => HarvestJob, (job) => job.source)
  jobs: HarvestJob[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
