import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { QuizAttempt } from "./entities/quiz-attempt.entity";
import { QuestionAttempt } from "./entities/question-attempt.entity";
import { Question } from "../questions/entities/question.entity";

@Injectable()
export class QuizService {
  constructor(
    @InjectRepository(QuizAttempt)
    private attemptRepository: Repository<QuizAttempt>,
    @InjectRepository(QuestionAttempt)
    private questionAttemptRepository: Repository<QuestionAttempt>,
    @InjectRepository(Question)
    private questionRepository: Repository<Question>,
  ) {}

  async startQuiz(
    userId: string,
    data: {
      subject: string;
      questionCount: number;
      difficulty?: string;
      timeLimit?: number;
    },
  ) {
    const questions = await this.questionRepository
      .createQueryBuilder("q")
      .where("q.subject = :subject", { subject: data.subject })
      .orderBy("RANDOM()")
      .take(data.questionCount)
      .getMany();

    if (questions.length === 0) {
      throw new NotFoundException("No questions found for this subject");
    }

    const attempt = this.attemptRepository.create({
      userId,
      subject: data.subject,
      questionCount: questions.length,
      difficulty: data.difficulty,
      timeLimit: data.timeLimit,
      startedAt: new Date(),
    });

    return this.attemptRepository.save(attempt);
  }

  async getQuestions(attemptId: string): Promise<Question[]> {
    const attempt = await this.attemptRepository.findOne({
      where: { id: attemptId },
    });
    if (!attempt) {
      throw new NotFoundException("Attempt not found");
    }

    return this.questionRepository
      .createQueryBuilder("q")
      .where("q.subject = :subject", { subject: attempt.subject })
      .orderBy("RANDOM()")
      .take(attempt.questionCount)
      .getMany();
  }

  async submitQuiz(
    attemptId: string,
    userId: string,
    answers: { questionId: string; answer: string; timeTaken: number }[],
  ) {
    const attempt = await this.attemptRepository.findOne({
      where: { id: attemptId, userId },
    });
    if (!attempt) {
      throw new NotFoundException("Attempt not found");
    }

    let score = 0;

    for (const answer of answers) {
      const question = await this.questionRepository.findOne({
        where: { id: answer.questionId },
      });
      if (!question) continue;

      const isCorrect =
        question.correctAnswer?.toLowerCase() === answer.answer?.toLowerCase();
      if (isCorrect) score++;

      const questionAttempt = this.questionAttemptRepository.create({
        attemptId,
        questionId: answer.questionId,
        userAnswer: answer.answer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        marksEarned: isCorrect ? question.marks : 0,
        timeTaken: answer.timeTaken,
      });

      await this.questionAttemptRepository.save(questionAttempt);
    }

    const percentage = (score / attempt.questionCount) * 100;
    await this.attemptRepository.update(attemptId, {
      score,
      totalMarks: attempt.questionCount,
      percentage,
      passed: percentage >= 50,
      completedAt: new Date(),
      timeTaken: answers.reduce((sum, a) => sum + a.timeTaken, 0),
    });

    return this.attemptRepository.findOne({ where: { id: attemptId } });
  }

  async getUserAttempts(userId: string) {
    return this.attemptRepository.find({
      where: { userId },
      order: { createdAt: "DESC" },
    });
  }
}
