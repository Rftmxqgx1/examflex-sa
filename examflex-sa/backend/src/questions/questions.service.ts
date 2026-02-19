import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Question } from "./entities/question.entity";

@Injectable()
export class QuestionsService {
  constructor(
    @InjectRepository(Question)
    private questionRepository: Repository<Question>,
  ) {}

  async findAll(filters?: {
    subject?: string;
    topic?: string;
    difficulty?: string;
  }) {
    const query = this.questionRepository.createQueryBuilder("q");

    if (filters?.subject) {
      query.andWhere("q.subject = :subject", { subject: filters.subject });
    }
    if (filters?.topic) {
      query.andWhere("q.topic = :topic", { topic: filters.topic });
    }
    if (filters?.difficulty) {
      query.andWhere("q.difficulty = :difficulty", {
        difficulty: filters.difficulty,
      });
    }

    return query.orderBy("q.eloRating", "DESC").getMany();
  }

  async findById(id: string): Promise<Question> {
    return this.questionRepository.findOne({ where: { id } });
  }

  async getBySubject(subject: string, limit = 10): Promise<Question[]> {
    return this.questionRepository
      .createQueryBuilder("q")
      .where("q.subject = :subject", { subject })
      .orderBy("RANDOM()")
      .take(limit)
      .getMany();
  }

  async updateStats(questionId: string, isCorrect: boolean) {
    const question = await this.questionRepository.findOne({
      where: { id: questionId },
    });
    if (!question) return;

    question.timesAnswered += 1;
    if (isCorrect) {
      question.timesCorrect += 1;
      question.eloRating = Math.min(2000, question.eloRating + 10);
    } else {
      question.eloRating = Math.max(500, question.eloRating - 10);
    }

    await this.questionRepository.save(question);
  }
}
