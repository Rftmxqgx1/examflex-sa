/**
 * ExamFlex SA — Weak Topic Tracking Service
 * Score < 40 weak, 40–69 developing, 70+ strong. Forgetting curve decay.
 */

import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThan } from "typeorm";
import {
  Entity, PrimaryGeneratedColumn, Column, Index,
  CreateDateColumn, UpdateDateColumn,
} from "typeorm";

@Entity("student_topic_mastery")
@Index(["userId", "subjectCode", "topic", "grade"], { unique: true })
export class StudentTopicMastery {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: string;

  @Column({ length: 10 })
  subjectCode: string;

  @Column()
  grade: number;

  @Column()
  topic: string;

  @Column({ nullable: true })
  subtopic: string;

  @Column({ type: "decimal", precision: 5, scale: 2, default: 50 })
  masteryScore: number;

  @Column({ default: 0 })
  totalAttempts: number;

  @Column({ default: 0 })
  correctAttempts: number;

  @Column({ type: "timestamp", nullable: true })
  lastPracticed: Date;

  @Column({ default: 0 })
  correctStreak: number;

  @Column({ default: 0 })
  weakFlagCount: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

export type MasteryLevel = "weak" | "developing" | "strong";

export interface TopicMasteryDto {
  subjectCode: string;
  grade: number;
  topic: string;
  subtopic: string;
  masteryScore: number;
  level: MasteryLevel;
  accuracy: number;
  totalAttempts: number;
  lastPracticed: Date | null;
  daysSinceLastPractice: number;
  needsRevision: boolean;
}

export interface QuestionResult {
  subjectCode: string;
  grade: number;
  topic: string;
  subtopic?: string;
  isCorrect: boolean;
  difficulty: "easy" | "medium" | "hard";
  marks: number;
}

@Injectable()
export class WeakTopicService {
  private readonly logger = new Logger(WeakTopicService.name);
  private readonly SCORE_DELTA = {
    correct: { easy: 3, medium: 5, hard: 8 },
    wrong: { easy: -5, medium: -7, hard: -10 },
  };
  private readonly MASTERY_THRESHOLDS = { weak: 40, developing: 70 };
  private readonly DECAY_RATE = 0.5;
  private readonly DECAY_GRACE_DAYS = 14;

  constructor(
    @InjectRepository(StudentTopicMastery)
    private readonly masteryRepo: Repository<StudentTopicMastery>,
  ) {}

  async recordAnswer(userId: string, result: QuestionResult): Promise<StudentTopicMastery> {
    return this.masteryRepo.manager.transaction(async (em) => {
      const repo = em.getRepository(StudentTopicMastery);
      let record = await repo.findOne({
        where: {
          userId,
          subjectCode: result.subjectCode,
          topic: result.topic,
          grade: result.grade,
        },
      });

      if (!record) {
        record = repo.create({
          userId,
          subjectCode: result.subjectCode,
          grade: result.grade,
          topic: result.topic,
          subtopic: result.subtopic || "",
          masteryScore: 50,
          totalAttempts: 0,
          correctAttempts: 0,
          correctStreak: 0,
          weakFlagCount: 0,
        });
      }

      record = this.applyDecay(record);
      const delta = result.isCorrect
        ? this.SCORE_DELTA.correct[result.difficulty]
        : this.SCORE_DELTA.wrong[result.difficulty];
      record.masteryScore = Math.max(0, Math.min(100, Number(record.masteryScore) + delta)) as any;
      record.totalAttempts++;
      record.lastPracticed = new Date();
      if (result.isCorrect) {
        record.correctAttempts++;
        record.correctStreak++;
      } else {
        record.correctStreak = 0;
      }
      if (Number(record.masteryScore) < this.MASTERY_THRESHOLDS.weak) {
        record.weakFlagCount++;
      }
      return repo.save(record);
    });
  }

  async getWeakTopics(
    userId: string,
    subjectCode?: string,
    grade?: number,
    limit = 10,
  ): Promise<TopicMasteryDto[]> {
    const qb = this.masteryRepo
      .createQueryBuilder("m")
      .where("m.userId = :userId", { userId })
      .andWhere("m.masteryScore < :threshold", { threshold: this.MASTERY_THRESHOLDS.developing });
    if (subjectCode) qb.andWhere("m.subjectCode = :subjectCode", { subjectCode });
    if (grade) qb.andWhere("m.grade = :grade", { grade });
    const records = await qb.orderBy("m.masteryScore", "ASC").limit(limit).getMany();
    return records.map(r => this.toDto(r));
  }

  async getSubjectMasteryMap(userId: string, subjectCode: string, grade: number): Promise<TopicMasteryDto[]> {
    const records = await this.masteryRepo.find({
      where: { userId, subjectCode, grade },
      order: { masteryScore: "ASC" },
    });
    return records.map(r => this.toDto(r));
  }

  async getStudyRecommendations(
    userId: string,
    grade: number,
  ): Promise<{
    mustRevise: TopicMasteryDto[];
    shouldPractice: TopicMasteryDto[];
    keepGoing: TopicMasteryDto[];
    overallReadiness: number;
  }> {
    const all = await this.masteryRepo.find({ where: { userId, grade } });
    const dtos = all.map(r => this.toDto(r));
    const mustRevise = dtos.filter(d => d.level === "weak");
    const shouldPractice = dtos.filter(d => d.level === "developing");
    const keepGoing = dtos.filter(d => d.level === "strong");
    const overallReadiness = all.length > 0
      ? Math.round(all.reduce((s, r) => s + Number(r.masteryScore), 0) / all.length)
      : 0;
    return { mustRevise, shouldPractice, keepGoing, overallReadiness };
  }

  async getTopicsDueForReview(userId: string, grade: number): Promise<TopicMasteryDto[]> {
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - this.DECAY_GRACE_DAYS);
    const records = await this.masteryRepo.find({
      where: { userId, grade, lastPracticed: LessThan(twoWeeksAgo) },
      order: { lastPracticed: "ASC" },
    });
    return records
      .filter(r => Number(r.masteryScore) < 85)
      .map(r => this.toDto(r));
  }

  private applyDecay(record: StudentTopicMastery): StudentTopicMastery {
    if (!record.lastPracticed) return record;
    const daysSince = Math.floor(
      (Date.now() - new Date(record.lastPracticed).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (daysSince > this.DECAY_GRACE_DAYS) {
      const decay = (daysSince - this.DECAY_GRACE_DAYS) * this.DECAY_RATE;
      record.masteryScore = Math.max(0, Number(record.masteryScore) - decay) as any;
    }
    return record;
  }

  private toDto(record: StudentTopicMastery): TopicMasteryDto {
    const score = Number(record.masteryScore);
    const level: MasteryLevel =
      score < this.MASTERY_THRESHOLDS.weak ? "weak"
      : score < this.MASTERY_THRESHOLDS.developing ? "developing"
      : "strong";
    const accuracy = record.totalAttempts > 0
      ? Math.round((record.correctAttempts / record.totalAttempts) * 100)
      : 0;
    const daysSince = record.lastPracticed
      ? Math.floor((Date.now() - new Date(record.lastPracticed).getTime()) / (1000 * 60 * 60 * 24))
      : 999;
    return {
      subjectCode: record.subjectCode,
      grade: record.grade,
      topic: record.topic,
      subtopic: record.subtopic,
      masteryScore: Math.round(score),
      level,
      accuracy,
      totalAttempts: record.totalAttempts,
      lastPracticed: record.lastPracticed,
      daysSinceLastPractice: daysSince,
      needsRevision: daysSince > this.DECAY_GRACE_DAYS || level === "weak",
    };
  }
}
