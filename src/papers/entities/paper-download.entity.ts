import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Index,
  CreateDateColumn,
} from "typeorm";

@Entity("paper_downloads")
@Index(["paperId", "downloadedAt"])
export class PaperDownload {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Index()
  @Column()
  paperId: string;

  @Index()
  @Column({ nullable: true })
  userId: string | null;

  @Column({ length: 45, nullable: true })
  ipAddress: string | null;

  @Column({ type: "text", nullable: true })
  userAgent: string | null;

  @CreateDateColumn()
  downloadedAt: Date;
}
