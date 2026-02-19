import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from "typeorm";

@Entity("exam_papers")
export class ExamPaper {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  subject: string;

  @Column()
  year: number;

  @Column({ nullable: true })
  term: string;

  @Column({ name: "paper_number", nullable: true })
  paperNumber: number;

  @Column({ name: "exam_period", nullable: true })
  examPeriod: string;

  @Column({ nullable: true })
  province: string;

  @Column({ name: "pdf_url", nullable: true })
  pdfUrl: string;

  @Column({ name: "pdf_path", nullable: true })
  pdfPath: string;

  @Column({ name: "page_count", nullable: true })
  pageCount: number;

  @Column({ name: "file_size", nullable: true })
  fileSize: number;

  @Column({ nullable: true })
  source: string;

  @Column({ name: "is_verified", default: false })
  isVerified: boolean;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}
