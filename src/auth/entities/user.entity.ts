import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

export type AccessTierType = "registered" | "starter" | "pro" | "elite";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  passwordHash: string | null;

  @Column({ default: "student" })
  role: string;

  @Column({ nullable: true })
  school: string;

  @Column({ nullable: true })
  grade: number;

  @Column({ length: 2, default: "en" })
  preferredLanguage: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  province: string | null;

  @Column({ length: 20, default: "registered" })
  accessTier: AccessTierType;

  @Column({ nullable: true })
  paidUntil: Date;

  @Column({ nullable: true })
  freeTierEndDate: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
