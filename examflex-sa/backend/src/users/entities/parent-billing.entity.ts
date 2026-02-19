import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, OneToMany, OneToOne, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
  PENDING = 'PENDING',
  PAUSED = 'PAUSED',
}

export enum PaymentMethod {
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  BANK_TRANSFER = 'BANK_TRANSFER',
  SNAP_SCAN = 'SNAP_SCAN',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

@Entity('parent_accounts')
@Index(['userId'], { unique: true })
export class ParentAccount {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  userId: string;

  @OneToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ nullable: true })
  phoneNumber: string;

  @Column({ nullable: true })
  idNumber: string;

  @Column({ nullable: true })
  paymentMethod: string;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ nullable: true })
  verifiedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('child_subscriptions')
@Index(['parentId'])
@Index(['childId'])
@Index(['status'])
export class ChildSubscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  parentId: string;

  @ManyToOne(() => ParentAccount)
  @JoinColumn({ name: 'parentId' })
  parent: ParentAccount;

  @Column()
  childId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'childId' })
  child: User;

  @Column()
  tier: string;

  @Column({
    type: 'enum',
    enum: SubscriptionStatus,
    default: SubscriptionStatus.ACTIVE,
  })
  status: SubscriptionStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monthlyAmount: number;

  @Column({ nullable: true })
  startDate: Date;

  @Column({ nullable: true })
  endDate: Date;

  @Column({ nullable: true })
  nextBillingDate: Date;

  @Column({ default: true })
  autoRenew: boolean;

  @Column({ default: 0 })
  questionsAllowedToday: number;

  @Column({ default: 0 })
  questionsUsedToday: number;

  @Column({ nullable: true })
  lastResetDate: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  canUseQuestions(): boolean {
    if (this.questionsAllowedToday === -1) return true;
    return this.questionsUsedToday < this.questionsAllowedToday;
  }

  incrementUsage(): void {
    const today = new Date().toDateString();
    if (this.lastResetDate && new Date(this.lastResetDate).toDateString() !== today) {
      this.questionsUsedToday = 1;
      this.lastResetDate = new Date();
    } else {
      this.questionsUsedToday += 1;
    }
  }
}

@Entity('payments')
@Index(['parentId'])
@Index(['childSubscriptionId'])
@Index(['status'])
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  parentId: string;

  @ManyToOne(() => ParentAccount)
  @JoinColumn({ name: 'parentId' })
  parent: ParentAccount;

  @Column({ nullable: true })
  childSubscriptionId: string;

  @ManyToOne(() => ChildSubscription)
  @JoinColumn({ name: 'childSubscriptionId' })
  childSubscription: ChildSubscription;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ default: 'ZAR' })
  currency: string;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  status: PaymentStatus;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
  })
  paymentMethod: PaymentMethod;

  @Column({ nullable: true })
  paymentReference: string;

  @Column({ nullable: true })
  externalReference: string;

  @Column({ nullable: true })
  gatewayResponse: string;

  @Column({ nullable: true })
  paidAt: Date;

  @Column({ nullable: true })
  failedAt: Date;

  @Column({ nullable: true })
  failureReason: string;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity('subscription_plans')
export class SubscriptionPlan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monthlyPrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  yearlyPrice: number;

  @Column({ type: 'int', default: -1 })
  dailyQuestions: number;

  @Column({ type: 'int', default: 2 })
  maxSubjects: number;

  @Column({ default: false })
  includesHigherGrade: boolean;

  @Column({ default: false })
  includesAllSubjects: boolean;

  @Column({ default: false })
  includesAnalytics: boolean;

  @Column({ default: false })
  includesOffline: boolean;

  @Column({ default: false })
  includesAI: boolean;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  features: string;

  @CreateDateColumn()
  createdAt: Date;
}
