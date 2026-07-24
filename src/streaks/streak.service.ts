/**
 * ExamFlex SA — Streak Engine
 * SA-aware: weekends & public holidays don't break streaks.
 * Loads holidays from DB (public_holidays table).
 */

import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
  Entity, PrimaryGeneratedColumn, Column, Index,
  CreateDateColumn, UpdateDateColumn,
} from "typeorm";
import { PublicHoliday } from "../common/entities/public-holiday.entity";

@Entity("student_streaks")
@Index(["userId"], { unique: true })
export class StudentStreak {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: string;

  @Column({ default: 0 })
  currentStreak: number;

  @Column({ default: 0 })
  longestStreak: number;

  @Column({ default: 0 })
  totalXp: number;

  @Column({ default: 0 })
  todayXp: number;

  @Column({ type: "date", nullable: true })
  lastStudyDate: string;

  @Column({ default: 2 })
  freezeTokens: number;

  @Column({ nullable: true })
  freezeReplenishMonth: string;

  @Column({ default: 0 })
  totalQuestionsAnswered: number;

  @Column({ default: 0 })
  totalSessions: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity("xp_events")
export class XpEvent {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: string;

  @Column()
  xpAwarded: number;

  @Column({ length: 50 })
  eventType: string;

  @Column({ nullable: true })
  description: string;

  @CreateDateColumn()
  createdAt: Date;
}

const XP = {
  QUESTION_CORRECT: 5,
  QUESTION_WRONG: 1,
  QUIZ_COMPLETE: 25,
  STREAK_BONUS_PER_DAY: 2,
  MILESTONES: { 3: 50, 7: 100, 14: 200, 30: 500, 60: 750, 100: 1000 } as Record<number, number>,
};

@Injectable()
export class StreakService {
  private readonly logger = new Logger(StreakService.name);
  private holidaysCache: Set<string> | null = null;
  private holidaysCacheExpiry = 0;
  private readonly CACHE_TTL_MS = 60 * 60 * 1000;

  constructor(
    @InjectRepository(StudentStreak)
    private readonly streakRepo: Repository<StudentStreak>,
    @InjectRepository(XpEvent)
    private readonly xpRepo: Repository<XpEvent>,
    @InjectRepository(PublicHoliday)
    private readonly holidayRepo: Repository<PublicHoliday>,
  ) {}

  private async getHolidayDates(): Promise<Set<string>> {
    const now = Date.now();
    if (this.holidaysCache && now < this.holidaysCacheExpiry) {
      return this.holidaysCache;
    }
    try {
      const rows = await this.holidayRepo.find({ select: ["holidayDate"] });
      this.holidaysCache = new Set(rows.map(r => String(r.holidayDate)));
      this.holidaysCacheExpiry = now + this.CACHE_TTL_MS;
      return this.holidaysCache;
    } catch {
      this.logger.warn("Failed to load holidays from DB, using empty set");
      this.holidaysCache = new Set();
      return this.holidaysCache;
    }
  }

  private async isGraceDay(dateStr: string | null): Promise<boolean> {
    if (!dateStr) return false;
    const date = new Date(dateStr);
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) return true;
    const holidays = await this.getHolidayDates();
    return holidays.has(dateStr);
  }

  async recordActivity(
    userId: string,
    activityType: "question_correct" | "question_wrong" | "quiz_complete",
    metadata?: { streak?: number; subject?: string },
  ): Promise<{
    xpAwarded: number;
    newStreak: number;
    milestoneReached?: number;
    streakMessage?: string;
  }> {
    return this.streakRepo.manager.transaction(async (em) => {
      const streakRepo = em.getRepository(StudentStreak);
      const xpRepo = em.getRepository(XpEvent);

      let record = await this.getOrCreate(userId, streakRepo);
      record = this.replenishFreezeIfNewMonth(record);

      const todayStr = this.todaySAST();
      const wasActiveToday = record.lastStudyDate === todayStr;
      const wasActiveYesterday = record.lastStudyDate === this.dateOffsetSAST(-1);

      let streakChanged = false;
      let milestoneReached: number | undefined;

      if (!wasActiveToday) {
        const grace = await this.isGraceDay(record.lastStudyDate);
        if (wasActiveYesterday || grace) {
          record.currentStreak++;
          streakChanged = true;
        } else if (this.canUseFreeze(record)) {
          record.freezeTokens--;
          record.currentStreak++;
          streakChanged = true;
          this.logger.log(`Auto-freeze used for user ${userId}`);
        } else {
          record.currentStreak = 1;
          streakChanged = true;
        }
        record.lastStudyDate = todayStr;
        record.longestStreak = Math.max(record.longestStreak, record.currentStreak);
        milestoneReached = XP.MILESTONES[record.currentStreak] ? record.currentStreak : undefined;
      }

      let xpAwarded = 0;
      switch (activityType) {
        case "question_correct":
          xpAwarded = XP.QUESTION_CORRECT;
          record.totalQuestionsAnswered++;
          break;
        case "question_wrong":
          xpAwarded = XP.QUESTION_WRONG;
          record.totalQuestionsAnswered++;
          break;
        case "quiz_complete":
          xpAwarded = XP.QUIZ_COMPLETE + record.currentStreak * XP.STREAK_BONUS_PER_DAY;
          record.totalSessions++;
          break;
      }
      if (milestoneReached) xpAwarded += XP.MILESTONES[milestoneReached];
      record.totalXp += xpAwarded;
      record.todayXp = wasActiveToday ? record.todayXp + xpAwarded : xpAwarded;

      await streakRepo.save(record);
      if (xpAwarded > 0) {
        await xpRepo.save(xpRepo.create({
          userId,
          xpAwarded,
          eventType: activityType,
          description: milestoneReached ? `Streak milestone ${milestoneReached}` : undefined,
        }));
      }

      return {
        xpAwarded,
        newStreak: record.currentStreak,
        milestoneReached,
        streakMessage: this.buildStreakMessage(record.currentStreak, milestoneReached, streakChanged),
      };
    });
  }

  async useFreezeToken(userId: string): Promise<{ success: boolean; tokensRemaining: number }> {
    const record = await this.getOrCreate(userId, this.streakRepo);
    if (record.freezeTokens <= 0) return { success: false, tokensRemaining: 0 };
    record.freezeTokens--;
    record.lastStudyDate = this.todaySAST();
    await this.streakRepo.save(record);
    return { success: true, tokensRemaining: record.freezeTokens };
  }

  async getStreakDashboard(userId: string): Promise<{
    currentStreak: number;
    longestStreak: number;
    totalXp: number;
    todayXp: number;
    level: number;
    levelName: string;
    xpToNextLevel: number;
    freezeTokens: number;
    nextMilestone: number | null;
    xpHistory: Array<{ date: string; xp: number }>;
  }> {
    const record = await this.getOrCreate(userId, this.streakRepo);
    const { level, levelName, xpToNextLevel } = this.calculateLevel(record.totalXp);
    const nextMilestone = Object.keys(XP.MILESTONES).map(Number).find(m => m > record.currentStreak) ?? null;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentXp = await this.xpRepo
      .createQueryBuilder("x")
      .select("DATE(x.createdAt)", "date")
      .addSelect("SUM(x.xpAwarded)", "xp")
      .where("x.userId = :userId", { userId })
      .andWhere("x.createdAt >= :since", { since: sevenDaysAgo })
      .groupBy("DATE(x.createdAt)")
      .orderBy("date", "ASC")
      .getRawMany();

    return {
      currentStreak: record.currentStreak,
      longestStreak: record.longestStreak,
      totalXp: record.totalXp,
      todayXp: record.todayXp,
      level,
      levelName,
      xpToNextLevel,
      freezeTokens: record.freezeTokens,
      nextMilestone,
      xpHistory: recentXp.map(r => ({ date: r.date, xp: parseInt(r.xp) })),
    };
  }

  private calculateLevel(totalXp: number): { level: number; levelName: string; xpToNextLevel: number } {
    const levels = [
      { name: "Beginner", xp: 0 },
      { name: "Learner", xp: 200 },
      { name: "Student", xp: 600 },
      { name: "Scholar", xp: 1500 },
      { name: "Achiever", xp: 3000 },
      { name: "Top Pupil", xp: 6000 },
      { name: "Honours", xp: 12000 },
      { name: "Distinction", xp: 25000 },
      { name: "Matric Star", xp: 50000 },
    ];
    let level = 1, levelName = levels[0].name, xpToNextLevel = levels[1].xp;
    for (let i = 1; i < levels.length; i++) {
      if (totalXp >= levels[i].xp) {
        level = i + 1;
        levelName = levels[i].name;
        xpToNextLevel = i < levels.length - 1 ? levels[i + 1].xp - totalXp : 0;
      }
    }
    return { level, levelName, xpToNextLevel };
  }

  private todaySAST(): string {
    return new Date().toLocaleDateString("en-ZA", {
      timeZone: "Africa/Johannesburg",
      year: "numeric", month: "2-digit", day: "2-digit",
    }).split("/").reverse().join("-");
  }

  private dateOffsetSAST(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString("en-ZA", {
      timeZone: "Africa/Johannesburg",
      year: "numeric", month: "2-digit", day: "2-digit",
    }).split("/").reverse().join("-");
  }

  private canUseFreeze(record: StudentStreak): boolean {
    return record.freezeTokens > 0 && record.currentStreak >= 3;
  }

  private replenishFreezeIfNewMonth(record: StudentStreak): StudentStreak {
    const currentMonth = new Date().toISOString().substring(0, 7);
    if (record.freezeReplenishMonth !== currentMonth) {
      record.freezeTokens = 2;
      record.freezeReplenishMonth = currentMonth;
    }
    return record;
  }

  private buildStreakMessage(streak: number, milestone: number | undefined, changed: boolean): string {
    if (milestone) return `🔥 ${milestone}-day streak! You're on fire!`;
    if (changed && streak > 1) return `🔥 ${streak}-day streak! Keep going!`;
    if (streak === 1) return "Day 1 — Let's go!";
    return `Day ${streak} — consistent effort pays off!`;
  }

  private async getOrCreate(userId: string, repo: Repository<StudentStreak>): Promise<StudentStreak> {
    let record = await repo.findOne({ where: { userId } });
    if (!record) {
      record = repo.create({ userId });
      record = await repo.save(record);
    }
    return record;
  }
}
