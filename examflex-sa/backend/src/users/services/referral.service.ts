import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { 
  ReferralCode, 
  Referral, 
  ReferralReward,
  ReferralRewardType,
  ReferralStatus 
} from '../entities/referral.entity';
import { User } from '../entities/user.entity';

interface ReferralStats {
  totalReferrals: number;
  successfulReferrals: number;
  pendingReferrals: number;
  totalDiscountsGiven: number;
  totalDiscountMonths: number;
}

@Injectable()
export class ReferralService {
  private readonly logger = new Logger(ReferralService.name);

  constructor(
    @InjectRepository(ReferralCode)
    private codeRepo: Repository<ReferralCode>,
    @InjectRepository(Referral)
    private referralRepo: Repository<Referral>,
    @InjectRepository(ReferralReward)
    private rewardRepo: Repository<ReferralReward>,
  ) {}

  async generateReferralCode(userId: string): Promise<ReferralCode> {
    const existingCode = await this.codeRepo.findOne({ where: { userId } });
    if (existingCode) {
      return existingCode;
    }

    const code = this.generateUniqueCode();
    
    const referralCode = this.codeRepo.create({
      userId,
      code,
      maxUsages: 10,
      discountMonths: 3,
      discountPercentage: 10,
      expiresAt: this.getExpirationDate(365),
    });

    return this.codeRepo.save(referralCode);
  }

  async getUserReferralCode(userId: string): Promise<ReferralCode | null> {
    return this.codeRepo.findOne({ where: { userId } });
  }

  async applyReferralCode(userId: string, code: string): Promise<{
    success: boolean;
    message: string;
    discountMonths?: number;
    discountPercentage?: number;
  }> {
    const referralCode = await this.codeRepo.findOne({
      where: { code, isActive: true },
    });

    if (!referralCode) {
      return { success: false, message: 'Invalid referral code' };
    }

    if (referralCode.userId === userId) {
      return { success: false, message: 'Cannot use your own referral code' };
    }

    if (referralCode.usageCount >= referralCode.maxUsages) {
      return { success: false, message: 'Referral code has reached maximum uses' };
    }

    if (referralCode.expiresAt && referralCode.expiresAt < new Date()) {
      return { success: false, message: 'Referral code has expired' };
    }

    let referral = await this.referralRepo.findOne({
      where: { refereeId: userId },
    });

    if (referral && referral.status !== ReferralStatus.EXPIRED) {
      return { success: false, message: 'You have already used a referral code' };
    }

    referral = this.referralRepo.create({
      referrerId: referralCode.userId,
      refereeId: userId,
      referralCodeId: referralCode.id,
      status: ReferralStatus.SIGNED_UP,
      signedUpAt: new Date(),
    });

    await this.referralRepo.save(referral);

    referralCode.usageCount += 1;
    await this.codeRepo.save(referralCode);

    return {
      success: true,
      message: 'Referral code applied! Discount will be available after subscription.',
      discountMonths: referralCode.discountMonths,
      discountPercentage: referralCode.discountPercentage,
    };
  }

  async onSubscriptionStarted(userId: string): Promise<void> {
    const referral = await this.referralRepo.findOne({
      where: { refereeId: userId, status: ReferralStatus.SIGNED_UP },
    });

    if (!referral) return;

    const code = await this.codeRepo.findOne({
      where: { id: referral.referralCodeId },
    });

    if (!code) return;

    referral.status = ReferralStatus.SUBSCRIBED;
    referral.subscribedAt = new Date();
    await this.referralRepo.save(referral);

    const reward = this.rewardRepo.create({
      userId: referral.referrerId,
      rewardType: ReferralRewardType.DISCOUNT_MONTH,
      value: code.discountMonths,
      expiresAt: this.getExpirationDate(90),
    });
    await this.rewardRepo.save(reward);

    referral.status = ReferralStatus.REWARDED;
    referral.rewardedAt = new Date();
    referral.rewardType = ReferralRewardType.DISCOUNT_MONTH;
    referral.rewardValue = code.discountMonths;
    await this.referralRepo.save(referral);

    this.logger.log(`Referral reward applied: User ${referral.referrerId} earned ${code.discountMonths} months discount`);
  }

  async getUserRewards(userId: string): Promise<ReferralReward[]> {
    return this.rewardRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async getAvailableRewards(userId: string): Promise<{
    months: number;
    percentage: number;
  }> {
    const rewards = await this.rewardRepo.find({
      where: { userId, applied: false },
    });

    let totalMonths = 0;
    let totalPercentage = 0;

    for (const reward of rewards) {
      if (reward.rewardType === ReferralRewardType.FREE_MONTH) {
        totalMonths += reward.value;
      } else if (reward.rewardType === ReferralRewardType.CREDITS) {
        totalPercentage += reward.value;
      }
    }

    return { months: totalMonths, percentage: totalPercentage };
  }

  async applyRewardToSubscription(
    userId: string,
    subscriptionId: string,
  ): Promise<{ monthsApplied: number; percentageApplied: number }> {
    const rewards = await this.rewardRepo.find({
      where: { userId, applied: false },
    });

    let monthsApplied = 0;
    let percentageApplied = 0;

    for (const reward of rewards) {
      if (reward.expiresAt && reward.expiresAt < new Date()) {
        continue;
      }

      reward.applied = true;
      reward.appliedAt = new Date();
      reward.subscriptionId = subscriptionId;
      await this.rewardRepo.save(reward);

      if (reward.rewardType === ReferralRewardType.FREE_MONTH) {
        monthsApplied += reward.value;
      } else if (reward.rewardType === ReferralRewardType.CREDITS) {
        percentageApplied += reward.value;
      }
    }

    return { monthsApplied, percentageApplied };
  }

  async getReferralStats(userId: string): Promise<ReferralStats> {
    const referrals = await this.referralRepo.find({
      where: { referrerId: userId },
    });

    const rewards = await this.rewardRepo.find({
      where: { userId },
    });

    return {
      totalReferrals: referrals.length,
      successfulReferrals: referrals.filter(r => r.status === ReferralStatus.REWARDED).length,
      pendingReferrals: referrals.filter(r => r.status === ReferralStatus.SIGNED_UP).length,
      totalDiscountsGiven: rewards.filter(r => r.applied).length,
      totalDiscountMonths: rewards
        .filter(r => r.rewardType === ReferralRewardType.DISCOUNT_MONTH && r.applied)
        .reduce((sum, r) => sum + r.value, 0),
    };
  }

  async getReferralLink(userId: string): Promise<string> {
    let code = await this.getUserReferralCode(userId);
    if (!code) {
      code = await this.generateReferralCode(userId);
    }
    return `https://examflex.sa/register?ref=${code.code}`;
  }

  private generateUniqueCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  private getExpirationDate(days: number): Date {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date;
  }
}
