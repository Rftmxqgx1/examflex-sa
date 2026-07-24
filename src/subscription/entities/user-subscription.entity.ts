import { Entity, PrimaryGeneratedColumn, Column, Index, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { SubscriptionPlan } from "./subscription-plan.entity";

export type SubscriptionStatus = "active" | "cancelled" | "expired" | "trial";

@Entity("user_subscriptions")
@Index(["userId", "status"])
export class UserSubscription {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  @Index()
  userId: string;

  @Column()
  planId: string;

  @ManyToOne(() => SubscriptionPlan)
  @JoinColumn({ name: "planId" })
  plan: SubscriptionPlan;

  @Column({ type: "varchar", length: 20, default: "active" })
  status: SubscriptionStatus;

  @Column({ type: "timestamp" })
  startDate: Date;

  @Column({ type: "timestamp", nullable: true })
  endDate: Date | null;

  @Column({ default: true })
  autoRenew: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
