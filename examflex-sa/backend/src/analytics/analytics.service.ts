import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { MatricResult } from "./entities/matric-results.entity";
import { NationalAnalytics } from "./entities/national-analytics.entity";

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(MatricResult)
    private matricResultRepository: Repository<MatricResult>,
    @InjectRepository(NationalAnalytics)
    private nationalAnalyticsRepository: Repository<NationalAnalytics>,
  ) {}

  async getNationalTrends() {
    return this.nationalAnalyticsRepository.find({ order: { year: "DESC" } });
  }

  async getSchoolRankings(province?: string, year?: number) {
    const query = this.matricResultRepository
      .createQueryBuilder("result")
      .innerJoinAndSelect("result.school", "school")
      .orderBy("result.passRate", "DESC");

    if (province) {
      query.andWhere("school.province = :province", { province });
    }
    if (year) {
      query.andWhere("result.year = :year", { year });
    }

    return query.take(50).getMany();
  }

  async getUserPerformance(userId: string) {
    return {
      totalQuizzes: 0,
      averageScore: 0,
      strongestSubject: null,
      weakestSubject: null,
    };
  }
}
