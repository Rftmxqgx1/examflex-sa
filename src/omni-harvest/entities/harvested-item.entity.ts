import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn } from "typeorm";
import { HarvestSource } from "./harvest-source.entity";
import { HarvestJob } from "./harvest-job.entity";

export type ItemType = "question_paper" | "memorandum" | "data_sheet" | "answer_book" | "question" | "study_guide" | "timetable" | "syllabus" | "supplement";
export type ItemStatus = "raw" | "processed" | "enriched" | "published" | "archived" | "failed";
export type ItemLanguage = "en" | "af" | "zu" | "xh" | "st" | "tn" | "ts" | "ss" | "ve" | "nr";

@Entity("oh_items")
@Index(["sourceId", "externalId"], { unique: true })
@Index(["grade", "subjectCode", "year", "examType"])
@Index(["itemType", "status"])
@Index(["checksum"])
export class HarvestedItem {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  sourceId: string;

  @ManyToOne(() => HarvestSource, { onDelete: "CASCADE" })
  @JoinColumn({ name: "sourceId" })
  source: HarvestSource;

  @Column({ nullable: true })
  jobId: string;

  @Column({ length: 255 })
  externalId: string;

  @Column({ length: 100 })
  itemType: ItemType;

  @Column({ length: 20, default: "raw" })
  status: ItemStatus;

  @Column({ default: 0 })
  grade: number;

  @Column({ length: 10 })
  subjectCode: string;

  @Column({ length: 255 })
  subjectName: string;

  @Column()
  year: number;

  @Column({ length: 30, nullable: true })
  examType: string;

  @Column({ length: 60, nullable: true })
  province: string;

  @Column({ default: 1 })
  paperNumber: number;

  @Column({ length: 2, default: "en" })
  language: ItemLanguage;

  @Column({ length: 500 })
  title: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ length: 1024 })
  sourceUrl: string;

  @Column({ length: 1024, nullable: true })
  downloadUrl: string;

  @Column({ length: 1024, nullable: true })
  storagePath: string;

  @Column({ nullable: true })
  fileSizeBytes: number;

  @Column({ length: 64, nullable: true })
  checksum: string;

  @Column({ type: "text", nullable: true })
  rawMetadata: string;

  @Column({ type: "text", nullable: true })
  ocrText: string;

  @Column({ type: "jsonb", default: {} })
  metadata: Record<string, any>;

  @Column({ type: "jsonb", default: {} })
  tags: string[];

  @Column({ nullable: true })
  pageCount: number;

  @Column({ type: "int", default: 0 })
  downloadCount: number;

  @Column({ nullable: true })
  lastAccessedAt: Date;

  @CreateDateColumn()
  harvestedAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
