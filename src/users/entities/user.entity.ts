/**
 * ExamFlex SA — User Entity
 * Supports 4-tier access: registered, starter, pro, elite
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

export type AccessTierType = "registered" | "starter" | "pro" | "elite";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  email: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  passwordHash: string | null;

  @Column()
  name: string;

  @Column({ default: 12 })
  grade: number;

  @Column({ length: 2, default: "en" })
  preferredLanguage: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  province: string | null;

  @Column({ length: 20, default: "registered" })
  accessTier: AccessTierType;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
