import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from "typeorm";

@Entity("scraped_paper")
@Index(["grade", "subjectCode", "year"])
@Index(["sourceUrl"], { unique: true })
export class ScrapedPaper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  grade: number;

  @Column({ length: 20, nullable: true, name: "subject_code" })
  subjectCode: string;

  @Column({ nullable: true, name: "subject_name_raw" })
  subjectNameRaw: string;

  @Column({ nullable: true })
  year: number;

  @Column({ length: 20, nullable: true, name: "exam_type" })
  examType: string;

  @Column({ length: 50, nullable: true })
  province: string;

  @Column({ nullable: true, name: "paper_number" })
  paperNumber: number;

  @Column({ length: 20, nullable: true, name: "document_type" })
  documentType: string;

  @Column({ length: 10, nullable: true })
  language: string;

  @Column({ nullable: true, name: "source_url" })
  sourceUrl: string;

  @Column({ length: 30, default: "pending" })
  status: string;

  @Column({ type: "text", nullable: true, name: "ocr_text" })
  ocrText: string;

  @Column({ nullable: true, name: "storage_path" })
  storagePath: string;

  @Column({ nullable: true, name: "file_size_bytes" })
  fileSizeBytes: number;

  @Column({ nullable: true, name: "page_count" })
  pageCount: number;

  @Column({ type: "text", nullable: true, name: "error_message" })
  errorMessage: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;
}