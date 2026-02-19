import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Subscription } from "./subscription.entity";
import { User } from "../../users/entities/user.entity";

@Entity("payments")
export class Payment {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "subscription_id", nullable: true })
  subscriptionId: string;

  @ManyToOne(() => Subscription, (sub) => sub.id, { nullable: true })
  @JoinColumn({ name: "subscription_id" })
  subscription: Subscription;

  @Column({ name: "user_id" })
  userId: string;

  @ManyToOne(() => User, (user) => user.id)
  @JoinColumn({ name: "user_id" })
  user: User;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  amount: number;

  @Column({ default: "ZAR" })
  currency: string;

  @Column({ nullable: true })
  status: string;

  @Column({ nullable: true })
  provider: string;

  @Column({ name: "transaction_id", nullable: true })
  transactionId: string;

  @Column({ nullable: true })
  reference: string;

  @Column({ name: "completed_at", nullable: true })
  completedAt: Date;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}
