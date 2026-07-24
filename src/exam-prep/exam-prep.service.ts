/**
 * ExamFlex SA — Exam Prep Session Service
 * Multiple attempts per paper. Practice, timed, review modes.
 */

import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Not } from "typeorm";
import {
  Entity, PrimaryGeneratedColumn, Column, Index,
  CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn,
} from "typeorm";
import { WeakTopicService } from "../weak-topics/weak-topic.service";
import { StreakService } from "../streaks/streak.service";

export type SessionMode = "practice" | "timed" | "review";
export type SessionStatus = "in_progress" | "completed" | "abandoned";

@Entity("exam_prep_sessions")
@Index(["userId", "paperId"])
export class ExamPrepSession {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  userId: string;

  @Column()
  paperId: number;

  @Column({ length: 10 })
  subjectCode: string;

  @Column()
  grade: number;

  @Column({ length: 20 })
  examType: string;

  @Column()
  year: number;

  @Column({ nullable: true, length: 30 })
  province: string;

  @Column({ length: 20 })
  mode: SessionMode;

  @Column({ length: 20, default: "in_progress" })
  status: SessionStatus;

  @Column({ default: 1 })
  attemptNumber: number;

  @Column({ default: 0 })
  totalQuestions: number;

  @Column({ default: 0 })
  answeredCount: number;

  @Column({ default: 0 })
  correctCount: number;

  @Column({ type: "decimal", precision: 5, scale: 2, default: 0 })
  scorePercent: number;

  @Column({ default: 0 })
  totalMarks: number;

  @Column({ type: "decimal", precision: 6, scale: 2, default: 0 })
  marksAchieved: number;

  @Column({ default: 0 })
  timeSpentSeconds: number;

  @Column({ nullable: true })
  timeLimitSeconds: number;

  @Column({ type: "jsonb", default: [] })
  topicBreakdown: Array<{ topic: string; subtopic: string; correct: number; total: number; marks: number }>;

  @Column({ type: "jsonb", default: [] })
  weakTopicsIdentified: string[];

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  improvementPercent: number;

  @OneToMany(() => QuestionAttempt, a => a.session, { cascade: true })
  questionAttempts: QuestionAttempt[];

  @CreateDateColumn()
  startedAt: Date;

  @UpdateDateColumn()
  lastActivityAt: Date;

  @Column({ type: "timestamp", nullable: true })
  completedAt: Date;
}

@Entity("question_attempts")
@Index(["sessionId", "questionId"])
export class QuestionAttempt {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  sessionId: string;

  @ManyToOne(() => ExamPrepSession, s => s.questionAttempts)
  @JoinColumn({ name: "sessionId" })
  session: ExamPrepSession;

  @Column()
  questionId: number;

  @Column({ type: "text" })
  userAnswer: string;

  @Column({ type: "text" })
  correctAnswer: string;

  @Column()
  isCorrect: boolean;

  @Column({ type: "decimal", precision: 4, scale: 2, default: 0 })
  marksAwarded: number;

  @Column()
  marksAvailable: number;

  @Column({ length: 20 })
  difficulty: "easy" | "medium" | "hard";

  @Column()
  topic: string;

  @Column({ nullable: true })
  subtopic: string;

  @Column({ default: 0 })
  timeTakenSeconds: number;

  @Column({ default: false })
  flaggedForReview: boolean;

  @CreateDateColumn()
  answeredAt: Date;
}

@Injectable()
export class ExamPrepService {
  private readonly logger = new Logger(ExamPrepService.name);

  constructor(
    @InjectRepository(ExamPrepSession)
    private readonly sessionRepo: Repository<ExamPrepSession>,
    @InjectRepository(QuestionAttempt)
    private readonly attemptRepo: Repository<QuestionAttempt>,
    private readonly weakTopicService: WeakTopicService,
    private readonly streakService: StreakService,
  ) {}

  async startSession(
    userId: string,
    payload: {
      paperId: number;
      subjectCode: string;
      grade: number;
      examType: string;
      year: number;
      province?: string;
      mode: SessionMode;
      totalQuestions: number;
      totalMarks: number;
      timeLimitSeconds?: number;
    },
  ): Promise<ExamPrepSession> {
    const previousAttempts = await this.sessionRepo.count({
      where: { userId, paperId: payload.paperId, status: "completed" },
    });
    const session = this.sessionRepo.create({
      userId,
      ...payload,
      status: "in_progress",
      attemptNumber: previousAttempts + 1,
      scorePercent: 0,
      correctCount: 0,
      answeredCount: 0,
      topicBreakdown: [],
      weakTopicsIdentified: [],
    });
    return this.sessionRepo.save(session);
  }

  async submitAnswer(
    sessionId: string,
    userId: string,
    payload: {
      questionId: number;
      userAnswer: string;
      correctAnswer: string;
      isCorrect: boolean;
      marksAwarded: number;
      marksAvailable: number;
      difficulty: "easy" | "medium" | "hard";
      topic: string;
      subtopic?: string;
      timeTakenSeconds: number;
    },
  ): Promise<{
    isCorrect: boolean;
    marksAwarded: number;
    streakUpdate: { xpAwarded: number; newStreak: number };
  }> {
    const session = await this.sessionRepo.findOne({
      where: { id: sessionId, userId, status: "in_progress" },
    });
    if (!session) throw new NotFoundException("Active session not found");

    await this.attemptRepo.save(this.attemptRepo.create({
      sessionId,
      ...payload,
      subtopic: payload.subtopic || "",
    }));

    session.answeredCount++;
    if (payload.isCorrect) session.correctCount++;
    session.marksAchieved = Number(session.marksAchieved) + payload.marksAwarded;
    session.lastActivityAt = new Date();
    session.topicBreakdown = this.updateTopicBreakdown(
      session.topicBreakdown,
      payload.topic,
      payload.subtopic || "",
      payload.isCorrect,
      payload.marksAwarded,
    );
    await this.sessionRepo.save(session);

    await this.weakTopicService.recordAnswer(userId, {
      subjectCode: session.subjectCode,
      grade: session.grade,
      topic: payload.topic,
      subtopic: payload.subtopic,
      isCorrect: payload.isCorrect,
      difficulty: payload.difficulty,
      marks: payload.marksAvailable,
    });

    const streakUpdate = await this.streakService.recordActivity(
      userId,
      payload.isCorrect ? "question_correct" : "question_wrong",
    );

    return {
      isCorrect: payload.isCorrect,
      marksAwarded: payload.marksAwarded,
      streakUpdate: { xpAwarded: streakUpdate.xpAwarded, newStreak: streakUpdate.newStreak },
    };
  }

  async completeSession(
    sessionId: string,
    userId: string,
    timeSpentSeconds: number,
  ): Promise<{
    session: ExamPrepSession;
    improvement: number | null;
    weakTopicsFound: string[];
    congratsMessage: string;
  }> {
    const session = await this.sessionRepo.findOne({
      where: { id: sessionId, userId },
    });
    if (!session) throw new NotFoundException("Session not found");

    session.status = "completed";
    session.timeSpentSeconds = timeSpentSeconds;
    session.completedAt = new Date();
    session.scorePercent = session.totalMarks > 0
      ? Math.round((Number(session.marksAchieved) / session.totalMarks) * 100)
      : session.totalQuestions > 0
      ? Math.round((session.correctCount / session.totalQuestions) * 100)
      : 0;

    session.weakTopicsIdentified = session.topicBreakdown
      .filter(t => t.total > 0 && t.correct / t.total < 0.5)
      .map(t => t.topic);

    let improvement: number | null = null;
    if (session.attemptNumber > 1) {
      const prevSession = await this.sessionRepo.findOne({
        where: {
          userId,
          paperId: session.paperId,
          status: "completed",
          id: Not(sessionId),
        },
        order: { completedAt: "DESC" },
      });
      if (prevSession) {
        improvement = Number(session.scorePercent) - Number(prevSession.scorePercent);
        session.improvementPercent = improvement;
      }
    }

    await this.sessionRepo.save(session);
    await this.streakService.recordActivity(userId, "quiz_complete");

    const congratsMessage = this.buildCongratsMessage(
      Number(session.scorePercent),
      session.attemptNumber,
      improvement,
    );

    return {
      session,
      improvement,
      weakTopicsFound: session.weakTopicsIdentified,
      congratsMessage,
    };
  }

  async getPaperAttemptHistory(userId: string, paperId: number) {
    const sessions = await this.sessionRepo.find({
      where: { userId, paperId, status: "completed" },
      order: { completedAt: "ASC" },
    });
    return sessions.map((s, i) => ({
      attemptNumber: s.attemptNumber,
      scorePercent: Number(s.scorePercent),
      marksAchieved: Number(s.marksAchieved),
      totalMarks: s.totalMarks,
      timeSpentSeconds: s.timeSpentSeconds,
      mode: s.mode,
      completedAt: s.completedAt,
      improvement: i > 0 ? Number(s.scorePercent) - Number(sessions[i - 1].scorePercent) : null,
    }));
  }

  async getStudentProgressOverview(
    userId: string,
    grade?: number,
    subjectCode?: string,
  ) {
    const qb = this.sessionRepo.createQueryBuilder("s")
      .where("s.userId = :userId", { userId })
      .andWhere("s.status = 'completed'");
    if (grade) qb.andWhere("s.grade = :grade", { grade });
    if (subjectCode) qb.andWhere("s.subjectCode = :subjectCode", { subjectCode });
    const sessions = await qb.orderBy("s.completedAt", "DESC").getMany();

    const totalStudyTimeSeconds = sessions.reduce((s, x) => s + x.timeSpentSeconds, 0);
    const totalQuestionsAnswered = sessions.reduce((s, x) => s + x.answeredCount, 0);
    const scores = sessions.map(s => Number(s.scorePercent));
    const averageScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const bestScore = scores.length ? Math.max(...scores) : 0;

    const bySubject = new Map<string, ExamPrepSession[]>();
    for (const s of sessions) {
      if (!bySubject.has(s.subjectCode)) bySubject.set(s.subjectCode, []);
      bySubject.get(s.subjectCode)!.push(s);
    }
    const subjectBreakdown = [...bySubject.entries()].map(([subj, subs]) => {
      const subScores = subs.map(s => Number(s.scorePercent));
      const avg = Math.round(subScores.reduce((a, b) => a + b, 0) / subScores.length);
      const trend = subScores.length >= 3
        ? subScores.slice(-3)[2] > subScores[0] ? "improving"
          : subScores.slice(-3)[2] < subScores[0] ? "declining"
          : "stable"
        : "stable";
      return { subjectCode: subj, sessions: subs.length, averageScore: avg, trend } as const;
    });

    return {
      totalSessions: sessions.length,
      totalQuestionsAnswered,
      averageScore,
      bestScore,
      totalStudyTimeHours: Math.round(totalStudyTimeSeconds / 3600 * 10) / 10,
      subjectBreakdown,
      recentSessions: sessions.slice(0, 5),
    };
  }

  private updateTopicBreakdown(
    breakdown: Array<{ topic: string; subtopic: string; correct: number; total: number; marks: number }>,
    topic: string,
    subtopic: string,
    isCorrect: boolean,
    marks: number,
  ) {
    const existing = breakdown.find(t => t.topic === topic);
    if (existing) {
      existing.total++;
      if (isCorrect) { existing.correct++; existing.marks += marks; }
    } else {
      breakdown.push({ topic, subtopic, total: 1, correct: isCorrect ? 1 : 0, marks: isCorrect ? marks : 0 });
    }
    return breakdown;
  }

  private buildCongratsMessage(score: number, attemptNumber: number, improvement: number | null): string {
    const prefix = attemptNumber > 1 ? `Attempt #${attemptNumber}: ` : "";
    const improvMsg = improvement !== null
      ? improvement > 0 ? ` 📈 Up ${improvement.toFixed(1)}% from last time!`
        : improvement < 0 ? ` Dropped ${Math.abs(improvement).toFixed(1)}% — review weak topics.`
        : " Same score — keep practising!"
      : "";
    if (score >= 80) return `${prefix}🏆 Excellent! ${score}% — Distinction!${improvMsg}`;
    if (score >= 70) return `${prefix}🎉 Great work! ${score}% — Merit.${improvMsg}`;
    if (score >= 60) return `${prefix}👍 ${score}% — Solid pass.${improvMsg}`;
    if (score >= 50) return `${prefix}✅ ${score}% — Passed! Strengthen weak topics.${improvMsg}`;
    return `${prefix}📚 ${score}% — Keep at it.${improvMsg}`;
  }
}
