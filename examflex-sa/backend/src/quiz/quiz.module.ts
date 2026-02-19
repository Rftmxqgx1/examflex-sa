import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { QuizController } from "./quiz.controller";
import { QuizService } from "./quiz.service";
import { QuizAttempt } from "./entities/quiz-attempt.entity";
import { QuestionAttempt } from "./entities/question-attempt.entity";
import { Question } from "../questions/entities/question.entity";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([QuizAttempt, QuestionAttempt, Question]),
    AuthModule,
  ],
  controllers: [QuizController],
  providers: [QuizService],
  exports: [QuizService],
})
export class QuizModule {}
