import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { User } from "../../users/entities/user.entity";
import { School } from "../../schools/entities/school.entity";

@Entity("school_admins")
export class SchoolAdmin {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "user_id", nullable: true })
  userId: string;

  @ManyToOne(() => User, (user) => user.id, { nullable: true })
  @JoinColumn({ name: "user_id" })
  user: User;

  @Column({ name: "school_id", nullable: true })
  schoolId: string;

  @ManyToOne(() => School, (school) => school.id, { nullable: true })
  @JoinColumn({ name: "school_id" })
  school: School;

  @Column({ name: "full_name" })
  fullName: string;

  @Column()
  email: string;

  @Column({ name: "phone_number", nullable: true })
  phoneNumber: string;

  @Column({ nullable: true })
  position: string;

  @Column({ name: "id_number", nullable: true })
  idNumber: string;

  @Column({ name: "proof_document_url", nullable: true })
  proofDocumentUrl: string;

  @Column({ default: "PENDING" })
  status: string;

  @Column({ name: "reviewed_at", nullable: true })
  reviewedAt: Date;

  @Column({ name: "rejection_reason", nullable: true })
  rejectionReason: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}
