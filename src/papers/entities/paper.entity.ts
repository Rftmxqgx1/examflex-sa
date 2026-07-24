import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Index,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

export type ExamType = "march" | "june" | "mock" | "november" | "supplementary";
export type PaperSource = "dbe" | "ieb" | "province" | "upload";

@Entity("papers")
@Index(["subjectCode", "year", "examType", "paperNumber"])
@Index(["year"])
@Index(["isActive"])
export class Paper {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ length: 500 })
  title: string;

  @Index()
  @Column({ length: 20 })
  subjectCode: string;

  @Column({ type: "int" })
  grade: number;

  @Index()
  @Column({ type: "int" })
  year: number;

  @Column({ length: 30 })
  examType: ExamType;

  @Column({ default: 1 })
  paperNumber: number;

  @Column({ type: "int", nullable: true })
  totalMarks: number | null;

  @Column({ type: "int", nullable: true })
  duration: number | null;

  @Column({ length: 1024, nullable: true })
  fileUrl: string | null;

  @Column({ type: "int", nullable: true })
  fileSize: number | null;

  @Column({ length: 20, default: "upload" })
  source: PaperSource;

  @Column({ length: 60, nullable: true })
  province: string | null;

  @Column({ length: 30, nullable: true })
  language: string | null;

  @Column({ default: 0 })
  downloadCount: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isArchived: boolean;

  @Column({ length: 64, nullable: true })
  checksum: string | null;

  @Column({ type: "jsonb", nullable: true })
  metadata: Record<string, any> | null;

  @Column({ type: "timestamptz", nullable: true })
  scrapedAt: Date | null;

  @Column({ length: 100, nullable: true })
  uploadedBy: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
