/**
 * ExamFlex SA — Exam Calendar & Push Notifications
 * T-14, T-7, T-3, T-1, T-0 milestones. Batch-optimized.
 */

import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { Cron } from "@nestjs/schedule";
import { Expo, ExpoPushMessage } from "expo-server-sdk";
import {
  Entity, PrimaryGeneratedColumn, Column, Index,
  CreateDateColumn, UpdateDateColumn,
} from "typeorm";
import { WeakTopicService } from "../weak-topics/weak-topic.service";

export interface SchoolTerm {
  year: number;
  term: 1 | 2 | 3 | 4;
  start: string;
  end: string;
  examPeriod?: { start: string; end: string; type: "march" | "june" | "mock" | "november" };
}

export const SA_SCHOOL_CALENDAR: SchoolTerm[] = [
  { year: 2025, term: 1, start: "2025-01-15", end: "2025-03-28", examPeriod: { start: "2025-03-10", end: "2025-03-28", type: "march" } },
  { year: 2025, term: 2, start: "2025-04-07", end: "2025-06-27", examPeriod: { start: "2025-06-02", end: "2025-06-27", type: "june" } },
  { year: 2025, term: 3, start: "2025-07-22", end: "2025-09-26", examPeriod: { start: "2025-08-25", end: "2025-09-26", type: "mock" } },
  { year: 2025, term: 4, start: "2025-10-06", end: "2025-11-28", examPeriod: { start: "2025-10-20", end: "2025-11-28", type: "november" } },
  { year: 2026, term: 1, start: "2026-01-14", end: "2026-03-27", examPeriod: { start: "2026-03-09", end: "2026-03-27", type: "march" } },
  { year: 2026, term: 2, start: "2026-04-07", end: "2026-06-26", examPeriod: { start: "2026-06-01", end: "2026-06-26", type: "june" } },
  { year: 2026, term: 3, start: "2026-07-20", end: "2026-09-25", examPeriod: { start: "2026-08-24", end: "2026-09-25", type: "mock" } },
  { year: 2026, term: 4, start: "2026-10-05", end: "2026-11-27", examPeriod: { start: "2026-10-19", end: "2026-11-27", type: "november" } },
];

@Entity("student_exam_subscriptions")
@Index(["userId", "subjectCode", "grade", "examType", "examYear"], { unique: true })
export class StudentExamSubscription {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: string;

  @Column({ length: 10 })
  subjectCode: string;

  @Column()
  grade: number;

  @Column({ length: 20 })
  examType: "march" | "june" | "mock" | "november" | "supplementary";

  @Column()
  examYear: number;

  @Column({ type: "date", nullable: true })
  examDate: string;

  @Column({ length: 30, nullable: true })
  province: string;

  @Column({ default: true })
  notificationsEnabled: boolean;

  @Column({ type: "jsonb", default: [] })
  notificationsSent: number[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity("push_tokens")
@Index(["userId"], { unique: true })
export class PushToken {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: string;

  @Column()
  token: string;

  @Column({ default: true })
  isActive: boolean;

  @UpdateDateColumn()
  updatedAt: Date;
}

const MILESTONE_DAYS = [14, 7, 3, 1, 0];
const HTTP_TIMEOUT_MS = 15000;

@Injectable()
export class ExamCalendarService {
  private readonly logger = new Logger(ExamCalendarService.name);
  private expo: Expo | null = null;

  constructor(
    @InjectRepository(StudentExamSubscription)
    private readonly subscriptionRepo: Repository<StudentExamSubscription>,
    @InjectRepository(PushToken)
    private readonly pushTokenRepo: Repository<PushToken>,
    private readonly weakTopicService: WeakTopicService,
  ) {
    const token = process.env.EXPO_ACCESS_TOKEN;
    if (token && !token.includes("XXX")) {
      this.expo = new Expo({ accessToken: token });
    }
  }

  @Cron("0 7 * * *", { timeZone: "Africa/Johannesburg" })
  async runDailyNotifications(): Promise<void> {
    this.logger.log("Running daily exam notification check...");
    const today = new Date().toISOString().split("T")[0];
    const notifications = await this.buildDueNotifications(today);
    if (notifications.length === 0) {
      this.logger.log("No notifications due today");
      return;
    }
    await this.sendNotifications(notifications);
    this.logger.log(`Sent ${notifications.length} exam notifications`);
  }

  async registerPushToken(userId: string, token: string): Promise<void> {
    if (!Expo.isExpoPushToken(token)) {
      this.logger.warn(`Invalid Expo push token for user ${userId}`);
      return;
    }
    let record = await this.pushTokenRepo.findOne({ where: { userId } });
    if (!record) record = this.pushTokenRepo.create({ userId });
    record.token = token;
    record.isActive = true;
    await this.pushTokenRepo.save(record);
  }

  async subscribeToExam(
    userId: string,
    payload: {
      subjectCode: string;
      grade: number;
      examType: "march" | "june" | "mock" | "november" | "supplementary";
      examYear: number;
      examDate?: string;
      province?: string;
    },
  ): Promise<StudentExamSubscription> {
    let sub = await this.subscriptionRepo.findOne({
      where: {
        userId,
        subjectCode: payload.subjectCode,
        grade: payload.grade,
        examType: payload.examType,
        examYear: payload.examYear,
      },
    });
    if (!sub) sub = this.subscriptionRepo.create({ userId });
    Object.assign(sub, payload);
    sub.notificationsEnabled = true;
    sub.notificationsSent = [];
    return this.subscriptionRepo.save(sub);
  }

  async subscribeToAllGradeExams(
    userId: string,
    grade: number,
    subjectCodes: string[],
    year: number,
    province?: string,
  ): Promise<number> {
    const examTypes: Array<"march" | "june" | "mock" | "november"> =
      grade >= 10 ? ["march", "june", "mock", "november"] : ["march", "june", "november"];
    let count = 0;
    for (const subjectCode of subjectCodes) {
      for (const examType of examTypes) {
        await this.subscribeToExam(userId, { subjectCode, grade, examType, examYear: year, province });
        count++;
      }
    }
    return count;
  }

  async getUpcomingExams(userId: string) {
    const subscriptions = await this.subscriptionRepo.find({
      where: { userId, notificationsEnabled: true },
    });
    const today = new Date();
    return subscriptions
      .map(sub => {
        const examDate = sub.examDate
          ? new Date(sub.examDate)
          : this.estimateExamDate(sub.examYear, sub.examType);
        const daysUntil = examDate
          ? Math.ceil((examDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
          : null;
        const term = this.getTermForExamType(sub.examYear, sub.examType);
        return {
          subjectCode: sub.subjectCode,
          grade: sub.grade,
          examType: sub.examType,
          examYear: sub.examYear,
          examDate: examDate?.toISOString().split("T")[0] || null,
          daysUntil,
          term,
        };
      })
      .filter(e => e.daysUntil === null || e.daysUntil >= 0)
      .sort((a, b) => (a.daysUntil ?? 999) - (b.daysUntil ?? 999));
  }

  getCurrentTerm(): SchoolTerm | null {
    const today = new Date().toISOString().split("T")[0];
    return SA_SCHOOL_CALENDAR.find(t => today >= t.start && today <= t.end) || null;
  }

  private getTermForExamType(year: number, examType: string): SchoolTerm | null {
    return SA_SCHOOL_CALENDAR.find(t => t.year === year && t.examPeriod?.type === examType) || null;
  }

  private estimateExamDate(year: number, examType: string): Date | null {
    const term = this.getTermForExamType(year, examType);
    return term?.examPeriod ? new Date(term.examPeriod.start) : null;
  }

  private async buildDueNotifications(
    today: string,
  ): Promise<Array<{ userId: string; message: ExpoPushMessage; sub: StudentExamSubscription; milestone: number }>> {
    const allSubs = await this.subscriptionRepo.find({
      where: { notificationsEnabled: true },
    });
    const userIds = [...new Set(allSubs.map(s => s.userId))];
    const tokens = await this.pushTokenRepo.find({
      where: { userId: In(userIds), isActive: true },
    });
    const tokenByUser = new Map(tokens.map(t => [t.userId, t.token]));

    const notifications: Array<{ userId: string; message: ExpoPushMessage; sub: StudentExamSubscription; milestone: number }> = [];

    for (const sub of allSubs) {
      const token = tokenByUser.get(sub.userId);
      if (!token) continue;

      const examDate = sub.examDate
        ? new Date(sub.examDate)
        : this.estimateExamDate(sub.examYear, sub.examType);
      if (!examDate) continue;

      const daysUntil = Math.ceil(
        (examDate.getTime() - new Date(today).getTime()) / (1000 * 60 * 60 * 24)
      );
      const dueMilestone = MILESTONE_DAYS.find(m => m === daysUntil && !sub.notificationsSent.includes(m));
      if (dueMilestone === undefined) continue;

      const message = await this.buildNotificationMessage(sub, daysUntil, token);
      if (message) {
        notifications.push({ userId: sub.userId, message, sub, milestone: dueMilestone });
      }
    }

    for (const { sub, milestone } of notifications) {
      sub.notificationsSent = [...sub.notificationsSent, milestone];
      await this.subscriptionRepo.save(sub);
    }

    return notifications;
  }

  private async buildNotificationMessage(
    sub: StudentExamSubscription,
    daysUntil: number,
    pushToken: string,
  ): Promise<ExpoPushMessage | null> {
    const examLabel = `${sub.examType.charAt(0).toUpperCase() + sub.examType.slice(1)} exam`;
    let title: string;
    let body: string;

    if (daysUntil === 14) {
      title = `📅 2 weeks to your ${sub.subjectCode} ${examLabel}`;
      body = "Start revising weak topics now.";
    } else if (daysUntil === 7) {
      const weakTopics = await this.weakTopicService.getWeakTopics(sub.userId, sub.subjectCode, sub.grade, 3);
      body = weakTopics.length ? `Focus on: ${weakTopics.map(t => t.topic).join(", ")}` : "Use ExamFlex to find your weak topics.";
      title = `⚡ 1 week left for ${sub.subjectCode}!`;
    } else if (daysUntil === 3) {
      const weakTopics = await this.weakTopicService.getWeakTopics(sub.userId, sub.subjectCode, sub.grade, 2);
      body = `Revise ${weakTopics.map(t => t.topic).join(" & ") || "your key topics"} — you've got this!`;
      title = `🔥 3 days! Final push for ${sub.subjectCode}`;
    } else if (daysUntil === 1) {
      title = `📚 Tomorrow: ${sub.subjectCode} ${examLabel}`;
      body = "Read over your summaries tonight. Sleep early.";
    } else if (daysUntil === 0) {
      title = `🍀 Exam day! ${sub.subjectCode}`;
      body = "You've prepared well. Stay calm. Good luck!";
    } else {
      return null;
    }

    return {
      to: pushToken,
      title,
      body,
      data: { subjectCode: sub.subjectCode, grade: sub.grade, daysUntil },
      sound: "default",
      badge: 1,
    };
  }

  private async sendNotifications(
    notifications: Array<{ userId: string; message: ExpoPushMessage }>,
  ): Promise<void> {
    if (!this.expo) {
      this.logger.warn("Expo client not configured; skipping push");
      return;
    }
    const messages = notifications.map(n => n.message);
    const chunks = this.expo.chunkPushNotifications(messages);
    for (const chunk of chunks) {
      try {
        const tickets = await this.expo.sendPushNotificationsAsync(chunk);
        for (const ticket of tickets) {
          if (ticket.status === "error") {
            this.logger.error(`Push error: ${(ticket as any).message}`);
          }
        }
      } catch (err) {
        this.logger.error(`Expo push failed: ${(err as Error).message}`);
      }
    }
  }
}
