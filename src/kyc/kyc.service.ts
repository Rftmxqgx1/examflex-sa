import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { StudentProfile } from "./entities/student-profile.entity";
import { ProgressRecord } from "./entities/progress-record.entity";
import { CreateStudentProfileDto } from "./dto/create-student-profile.dto";
import { UpdateStudentProfileDto } from "./dto/update-student-profile.dto";
import { AddProgressDto } from "./dto/add-progress.dto";

@Injectable()
export class KycService {
  private readonly logger = new Logger(KycService.name);

  constructor(
    @InjectRepository(StudentProfile)
    private readonly profileRepo: Repository<StudentProfile>,
    @InjectRepository(ProgressRecord)
    private readonly progressRepo: Repository<ProgressRecord>,
  ) {}

  async createProfile(userId: string, dto: CreateStudentProfileDto): Promise<StudentProfile> {
    const profile = this.profileRepo.create({ ...dto, userId });
    return this.profileRepo.save(profile);
  }

  async getProfileByUserId(userId: string): Promise<StudentProfile> {
    const profile = await this.profileRepo.findOne({ where: { userId } });
    if (!profile) throw new NotFoundException("Student profile not found");
    return profile;
  }

  async updateProfile(id: string, dto: UpdateStudentProfileDto): Promise<StudentProfile> {
    const profile = await this.profileRepo.findOne({ where: { id } });
    if (!profile) throw new NotFoundException("Student profile not found");
    Object.assign(profile, dto);
    return this.profileRepo.save(profile);
  }

  async addProgress(profileId: string, dto: AddProgressDto): Promise<ProgressRecord> {
    const profile = await this.profileRepo.findOne({ where: { id: profileId } });
    if (!profile) throw new NotFoundException("Student profile not found");
    const record = this.progressRepo.create({ ...dto, profileId });
    return this.progressRepo.save(record);
  }

  async getProgress(profileId: string): Promise<ProgressRecord[]> {
    return this.progressRepo.find({
      where: { profileId },
      order: { weekStart: "DESC", createdAt: "DESC" },
    });
  }

  async getSubjectSummary(profileId: string): Promise<any[]> {
    const progress = await this.progressRepo.find({ where: { profileId } });
    const map = new Map<string, { topicsCompleted: number; totalTopics: number; quizzes: number[] }>();

    for (const record of progress) {
      const existing = map.get(record.subjectCode) || { topicsCompleted: 0, totalTopics: 0, quizzes: [] };
      existing.topicsCompleted += record.topicsCompleted;
      existing.totalTopics += record.totalTopics;
      if (record.quizScore !== null) existing.quizzes.push(record.quizScore);
      map.set(record.subjectCode, existing);
    }

    return Array.from(map.entries()).map(([subjectCode, data]) => {
      const avgQuiz = data.quizzes.length
        ? data.quizzes.reduce((a, b) => a + b, 0) / data.quizzes.length
        : null;
      return {
        subjectCode,
        topicsCompleted: data.topicsCompleted,
        totalTopics: data.totalTopics,
        completionRate: data.totalTopics > 0
          ? Math.round((data.topicsCompleted / data.totalTopics) * 100)
          : 0,
        averageQuizScore: avgQuiz !== null ? Math.round(avgQuiz * 100) / 100 : null,
        quizCount: data.quizzes.length,
      };
    });
  }
}
