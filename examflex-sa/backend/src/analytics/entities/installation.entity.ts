import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from "typeorm";

@Entity("installations")
export class Installation {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "installation_id", unique: true })
  installationId: string;

  @Column({ nullable: true })
  platform: string;

  @Column({ name: "os_version", nullable: true })
  osVersion: string;

  @Column({ name: "device_model", nullable: true })
  deviceModel: string;

  @Column({ name: "app_version", nullable: true })
  appVersion: string;

  @Column({ nullable: true })
  country: string;

  @Column({ nullable: true })
  region: string;

  @Column({ nullable: true })
  language: string;

  @Column({ name: "is_active", default: true })
  isActive: boolean;

  @Column({ name: "session_count", default: 0 })
  sessionCount: number;

  @Column({ name: "first_session_at", nullable: true })
  firstSessionAt: Date;

  @Column({ name: "last_session_at", nullable: true })
  lastSessionAt: Date;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}
