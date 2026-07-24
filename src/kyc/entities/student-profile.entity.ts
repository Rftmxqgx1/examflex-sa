import { Entity, PrimaryGeneratedColumn, Column, Index, CreateDateColumn, UpdateDateColumn } from "typeorm";

@Entity("student_profiles")
@Index(["userId"], { unique: true })
export class StudentProfile {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ unique: true })
  userId: string;

  @Column({ length: 255 })
  fullName: string;

  @Column()
  grade: number;

  @Column({ type: "jsonb", default: [] })
  subjects: string[];

  @Column({ type: "text" })
  interests: string;

  @Column({ type: "text" })
  futureStudies: string;

  @Column({ length: 255 })
  email: string;

  @Column({ length: 255, nullable: true })
  parentEmail: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
