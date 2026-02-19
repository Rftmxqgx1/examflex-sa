import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

export enum ReferralRewardType {
  DISCOUNT_MONTH = 'DISCOUNT_MONTH',
  FREE_MONTH = 'FREE_MONTH',
  CREDITS = 'CREDITS',
}

export enum ReferralStatus {
  PENDING = 'PENDING',
  SIGNED_UP = 'SIGNED_UP',
  SUBSCRIBED = 'SUBSCRIBED',
  REWARDED = 'REWARDED',
  EXPIRED = 'EXPIRED',
}

@Entity('referral_codes')
@Index(['code'], { unique: true })
@Index(['userId'])
export class ReferralCode {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column()
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ default: 0 })
  usageCount: number;

  @Column({ default: 5 })
  maxUsages: number;

  @Column({ default: 3 })
  discountMonths: number;

  @Column({ type: 'float', default: 0 })
  discountPercentage: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  expiresAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity('referrals')
@Index(['referrerId'])
@Index(['refereeId'])
@Index(['status'])
export class Referral {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  referrerId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'referrerId' })
  referrer: User;

  @Column({ nullable: true })
  refereeId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'refereeId' })
  referee: User;

  @Column({ nullable: true })
  referralCodeId: string;

  @ManyToOne(() => ReferralCode)
  @JoinColumn({ name: 'referralCodeId' })
  referralCode: ReferralCode;

  @Column({
    type: 'enum',
    enum: ReferralStatus,
    default: ReferralStatus.PENDING,
  })
  status: ReferralStatus;

  @Column({ nullable: true })
  signedUpAt: Date;

  @Column({ nullable: true })
  subscribedAt: Date;

  @Column({ nullable: true })
  rewardedAt: Date;

  @Column({
    type: 'enum',
    enum: ReferralRewardType,
    nullable: true,
  })
  rewardType: ReferralRewardType;

  @Column({ type: 'float', default: 0 })
  rewardValue: number;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity('referral_rewards')
@Index(['userId'])
@Index(['subscriptionId'])
export class ReferralReward {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ nullable: true })
  subscriptionId: string;

  @Column({
    type: 'enum',
    enum: ReferralRewardType,
  })
  rewardType: ReferralRewardType;

  @Column({ type: 'float' })
  value: number;

  @Column({ default: false })
  applied: boolean;

  @Column({ nullable: true })
  appliedAt: Date;

  @Column({ nullable: true })
  expiresAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
