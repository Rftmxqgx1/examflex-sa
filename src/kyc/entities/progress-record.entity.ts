import { Entity, PrimaryGeneratedColumn, Column, Index, CreateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { StudentProfile } from "./student-profile.entity";

@Entity("progress_records")
@Index(["profileId", "subjectCode"])
@Index(["profileId", "weekStart"])
export class ProgressRecord {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  profileId: string;

  @ManyToOne(() => StudentProfile, (profile) => profile.id)
  @JoinColumn({ name: "profileId" })
  profile: StudentProfile;

  @Column({ length: 10 })
  subjectCode: string;

  @Column({ default: 0 })
  topicsCompleted: number;

  @Column()
  totalTopics: number;

  @Column({ type: "float", nullable: true })
  quizScore: number | null;

  @Column({ type: "date" })
  weekStart: string;

  @Column({ type: "text", nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
