/**
 * ExamFlex SA — Access Control Service
 * 4-tier access: registered | starter | pro | elite
 */

import { Injectable, ForbiddenException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "../users/entities/user.entity";

export enum AccessTier {
  REGISTERED = "registered",
  STARTER = "starter",
  PRO = "pro",
  ELITE = "elite",
}

export interface TierConfig {
  tier: AccessTier;
  name: string;
  price: number;
  priceDisplay: string;
  color: string;
  gradientFrom: string;
  gradientTo: string;
  maxGrade: number;
  minGrade: number;
  dailyQuestions: number;
  maxSubjects: number;
  pdfAccess: boolean;
  interactiveQuiz: boolean;
  weakTopicEngine: boolean;
  streakTracking: boolean;
  pushNotifications: boolean;
  progressAnalytics: "basic" | "full" | "ai" | "none";
  provinceFiltering: boolean;
  examTypeFiltering: boolean;
  offlineMode: boolean;
  parentDashboard: boolean;
  aiPredictions: boolean;
  multipleAttempts: boolean;
  examReadinessScore: boolean;
  certificateOfCompletion: boolean;
  features: string[];
}

export const TIER_CONFIGS: Record<AccessTier, TierConfig> = {
  [AccessTier.REGISTERED]: {
    tier: AccessTier.REGISTERED, name: "Registered", price: 0, priceDisplay: "Free",
    color: "#64748B", gradientFrom: "#334155", gradientTo: "#1E293B",
    minGrade: 1, maxGrade: 12, dailyQuestions: 0, maxSubjects: 0,
    pdfAccess: true, interactiveQuiz: false, weakTopicEngine: false, streakTracking: false,
    pushNotifications: true, progressAnalytics: "none", provinceFiltering: true, examTypeFiltering: true,
    offlineMode: false, parentDashboard: false, aiPredictions: false, multipleAttempts: false,
    examReadinessScore: false, certificateOfCompletion: false,
    features: ["Browse all past exam papers", "Download PDFs", "Exam notifications"],
  },
  [AccessTier.STARTER]: {
    tier: AccessTier.STARTER, name: "Starter", price: 29, priceDisplay: "R29/month",
    color: "#22D3EE", gradientFrom: "#0891B2", gradientTo: "#0E7490",
    minGrade: 8, maxGrade: 12, dailyQuestions: 30, maxSubjects: 3,
    pdfAccess: true, interactiveQuiz: true, weakTopicEngine: true, streakTracking: true,
    pushNotifications: true, progressAnalytics: "basic", provinceFiltering: true, examTypeFiltering: true,
    offlineMode: false, parentDashboard: false, aiPredictions: false, multipleAttempts: true,
    examReadinessScore: false, certificateOfCompletion: false,
    features: ["30 questions/day", "Weak topics", "Streaks", "Basic analytics"],
  },
  [AccessTier.PRO]: {
    tier: AccessTier.PRO, name: "Pro", price: 59, priceDisplay: "R59/month",
    color: "#A855F7", gradientFrom: "#7C3AED", gradientTo: "#6D28D9",
    minGrade: 1, maxGrade: 12, dailyQuestions: -1, maxSubjects: -1,
    pdfAccess: true, interactiveQuiz: true, weakTopicEngine: true, streakTracking: true,
    pushNotifications: true, progressAnalytics: "full", provinceFiltering: true, examTypeFiltering: true,
    offlineMode: true, parentDashboard: false, aiPredictions: false, multipleAttempts: true,
    examReadinessScore: true, certificateOfCompletion: false,
    features: ["Unlimited questions", "Gr 1–12", "Offline mode", "Full analytics"],
  },
  [AccessTier.ELITE]: {
    tier: AccessTier.ELITE, name: "Elite", price: 99, priceDisplay: "R99/month",
    color: "#F43F5E", gradientFrom: "#E11D48", gradientTo: "#BE123C",
    minGrade: 1, maxGrade: 12, dailyQuestions: -1, maxSubjects: -1,
    pdfAccess: true, interactiveQuiz: true, weakTopicEngine: true, streakTracking: true,
    pushNotifications: true, progressAnalytics: "ai", provinceFiltering: true, examTypeFiltering: true,
    offlineMode: true, parentDashboard: true, aiPredictions: true, multipleAttempts: true,
    examReadinessScore: true, certificateOfCompletion: true,
    features: ["AI predictions", "Parent dashboard", "Certificates"],
  },
};

@Injectable()
export class AccessControlService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  getConfig(tier: AccessTier): TierConfig {
    return TIER_CONFIGS[tier];
  }
  getAllTiers(): TierConfig[] {
    return Object.values(TIER_CONFIGS);
  }

  canAccessPdf(tier: AccessTier): boolean {
    return TIER_CONFIGS[tier].pdfAccess;
  }

  canAccessInteractiveQuiz(tier: AccessTier): boolean {
    if (!TIER_CONFIGS[tier].interactiveQuiz) {
      throw new ForbiddenException(
        "Interactive quizzes require a Starter subscription or higher."
      );
    }
    return true;
  }

  canAccessGrade(tier: AccessTier, grade: number): boolean {
    const c = TIER_CONFIGS[tier];
    return grade >= c.minGrade && grade <= c.maxGrade;
  }

  assertGradeAccess(tier: AccessTier, grade: number): void {
    if (!this.canAccessGrade(tier, grade)) {
      const c = TIER_CONFIGS[tier];
      throw new ForbiddenException(
        `Your ${c.name} plan covers grades ${c.minGrade}–${c.maxGrade}. Grade ${grade} requires Pro or Elite.`
      );
    }
  }

  canAttemptQuestion(tier: AccessTier, questionsUsedToday: number): boolean {
    const limit = TIER_CONFIGS[tier].dailyQuestions;
    if (limit === -1) return true;
    if (limit === 0) return false;
    return questionsUsedToday < limit;
  }

  getRemainingQuestions(tier: AccessTier, questionsUsedToday: number): number {
    const limit = TIER_CONFIGS[tier].dailyQuestions;
    if (limit === -1) return 9999;
    if (limit === 0) return 0;
    return Math.max(0, limit - questionsUsedToday);
  }

  canAccessWeakTopicEngine(tier: AccessTier): boolean {
    return TIER_CONFIGS[tier].weakTopicEngine;
  }
  canAccessAiPredictions(tier: AccessTier): boolean {
    return TIER_CONFIGS[tier].aiPredictions;
  }
  canAccessParentDashboard(tier: AccessTier): boolean {
    return TIER_CONFIGS[tier].parentDashboard;
  }
  canAccessOfflineMode(tier: AccessTier): boolean {
    return TIER_CONFIGS[tier].offlineMode;
  }

  getUpgradePrompt(tier: AccessTier, feature: string): string {
    const next = this.getNextTier(tier);
    if (!next) return "You already have the highest tier.";
    return `${feature} is available on ${TIER_CONFIGS[next].name} at ${TIER_CONFIGS[next].priceDisplay}.`;
  }

  private getNextTier(tier: AccessTier): AccessTier | null {
    const order = [AccessTier.REGISTERED, AccessTier.STARTER, AccessTier.PRO, AccessTier.ELITE];
    const idx = order.indexOf(tier);
    return idx < order.length - 1 ? order[idx + 1] : null;
  }
}
