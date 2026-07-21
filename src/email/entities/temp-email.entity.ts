import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity("temp_emails")
export class TempEmail {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ length: 255 })
  emailAddress: string;

  @Column({ length: 255 })
  aliasTag: string;

  @Column({ length: 512 })
  baseEmail: string;

  @Column({ length: 512, nullable: true })
  sessionId: string;

  @Column({ length: 512, nullable: true })
  encryptionKey: string;

  @Column({ nullable: true })
  expiresAt: Date;

  @Column({ default: true })
  isActive: boolean;

  @Column({ length: 100, nullable: true })
  purpose: string;

  @Column({ type: "jsonb", default: {} })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;
}
