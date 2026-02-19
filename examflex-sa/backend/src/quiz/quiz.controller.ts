import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
} from "@nestjs/common";
import { QuizService } from "./quiz.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

@Controller("quiz")
@UseGuards(JwtAuthGuard)
export class QuizController {
  constructor(private quizService: QuizService) {}

  @Post("start")
  async startQuiz(
    @Request() req,
    @Body()
    body: {
      subject: string;
      questionCount: number;
      difficulty?: string;
      timeLimit?: number;
    },
  ) {
    return this.quizService.startQuiz(req.user.id, body);
  }

  @Get(":id/questions")
  async getQuestions(@Param("id") id: string) {
    return this.quizService.getQuestions(id);
  }

  @Post(":id/submit")
  async submitQuiz(
    @Request() req,
    @Param("id") id: string,
    @Body()
    body: {
      answers: { questionId: string; answer: string; timeTaken: number }[];
    },
  ) {
    return this.quizService.submitQuiz(id, req.user.id, body.answers);
  }

  @Get("attempts")
  async getAttempts(@Request() req) {
    return this.quizService.getUserAttempts(req.user.id);
  }
}
