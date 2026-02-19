import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, SubscriptionTier } from '../entities/user.entity';

@Injectable()
export class SubscriptionService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async upgradeTier(userId: string, newTier: SubscriptionTier): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    
    if (!user) {
      throw new Error('User not found');
    }

    user.subscriptionTier = newTier;
    user.subscriptionStart = new Date();
    
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1);
    user.subscriptionEnd = endDate;

    return this.usersRepository.save(user);
  }

  async checkAccess(userId: string, feature: string): Promise<boolean> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    
    if (!user) {
      return false;
    }

    const tierFeatures: Record<SubscriptionTier, string[]> = {
      [SubscriptionTier.STARTER]: [
        'basic_quizzes',
        'term1_papers',
        'term2_papers',
        'progress_tracking',
      ],
      [SubscriptionTier.PRO]: [
        'basic_quizzes',
        'all_papers',
        'analytics',
        'no_ads',
        'offline_mode',
        'higher_grade',
        'standard_grade',
      ],
      [SubscriptionTier.ELITE]: [
        'basic_quizzes',
        'all_papers',
        'analytics',
        'no_ads',
        'offline_mode',
        'higher_grade',
        'standard_grade',
        'ai_insights',
        'priority_support',
        'early_access',
        'certificates',
        'exam_readiness',
      ],
    };

    return tierFeatures[user.subscriptionTier]?.includes(feature) || false;
  }

  async validateQuestionAccess(userId: string): Promise<{ allowed: boolean; remaining: number }> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    
    if (!user) {
      throw new Error('User not found');
    }

    if (user.subscriptionTier !== SubscriptionTier.STARTER) {
      return { allowed: true, remaining: -1 };
    }

    const today = new Date();
    if (user.lastQuestionReset) {
      const lastReset = new Date(user.lastQuestionReset);
      if (lastReset.toDateString() !== today.toDateString()) {
        user.questionsUsedToday = 0;
        user.lastQuestionReset = today;
        await this.usersRepository.save(user);
      }
    }

    const remaining = Math.max(0, 20 - user.questionsUsedToday);
    return { allowed: remaining > 0, remaining };
  }

  async incrementUsage(userId: string): Promise<void> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    
    if (!user) return;

    const today = new Date();
    if (user.lastQuestionReset) {
      const lastReset = new Date(user.lastQuestionReset);
      if (lastReset.toDateString() !== today.toDateString()) {
        user.questionsUsedToday = 1;
        user.lastQuestionReset = today;
      } else {
        user.questionsUsedToday += 1;
      }
    } else {
      user.questionsUsedToday = 1;
      user.lastQuestionReset = today;
    }

    await this.usersRepository.save(user);
  }

  getTierInfo(tier: SubscriptionTier) {
    const tiers = {
      [SubscriptionTier.STARTER]: {
        name: 'Starter',
        price: 0,
        dailyQuestions: 20,
        maxSubjects: 2,
        color: '#22D3EE',
      },
      [SubscriptionTier.PRO]: {
        name: 'Pro',
        price: 49,
        dailyQuestions: -1,
        maxSubjects: 5,
        color: '#8B5CF6',
      },
      [SubscriptionTier.ELITE]: {
        name: 'Elite',
        price: 99,
        dailyQuestions: -1,
        maxSubjects: 20,
        color: '#EC4899',
      },
    };
    return tiers[tier];
  }
}
