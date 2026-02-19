import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ExamPaper } from "./entities/exam-paper.entity";

@Injectable()
export class PapersService {
  constructor(
    @InjectRepository(ExamPaper)
    private paperRepository: Repository<ExamPaper>,
  ) {}

  async findAll(filters?: {
    subject?: string;
    year?: number;
    province?: string;
  }) {
    const query = this.paperRepository.createQueryBuilder("paper");

    if (filters?.subject) {
      query.andWhere("paper.subject = :subject", { subject: filters.subject });
    }
    if (filters?.year) {
      query.andWhere("paper.year = :year", { year: filters.year });
    }
    if (filters?.province) {
      query.andWhere("paper.province = :province", {
        province: filters.province,
      });
    }

    return query.orderBy("paper.year", "DESC").getMany();
  }

  async findById(id: string): Promise<ExamPaper> {
    return this.paperRepository.findOne({ where: { id } });
  }

  async getSubjects(): Promise<string[]> {
    const papers = await this.paperRepository
      .createQueryBuilder("paper")
      .select("DISTINCT paper.subject", "subject")
      .getRawMany();
    return papers.map((p) => p.subject);
  }

  async getYears(): Promise<number[]> {
    const papers = await this.paperRepository
      .createQueryBuilder("paper")
      .select("DISTINCT paper.year", "year")
      .orderBy("paper.year", "DESC")
      .getRawMany();
    return papers.map((p) => p.year);
  }
}
