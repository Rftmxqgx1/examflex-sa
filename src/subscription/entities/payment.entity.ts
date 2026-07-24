import { Entity, PrimaryGeneratedColumn, Column, Index, CreateDateColumn } from "typeorm";

export type PaymentMethod = "payshap" | "card" | "manual" | "other";
export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";

@Entity("payments")
@Index(["userSubscriptionId", "status"])
export class Payment {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  @Index()
  userSubscriptionId: string;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  amount: number;

  @Column({ length: 3, default: "ZAR" })
  currency: string;

  @Column({ type: "varchar", length: 20, default: "other" })
  method: PaymentMethod;

  @Column({ length: 255, nullable: true })
  provider: string | null;

  @Column({ length: 255, nullable: true })
  reference: string | null;

  @Column({ type: "varchar", length: 20, default: "pending" })
  status: PaymentStatus;

  @Column({ type: "timestamp", nullable: true })
  paidAt: Date | null;

  @Column({ type: "text", nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
