import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ExamPrepSession, QuestionAttempt } from "./exam-prep.service";
import { ExamPrepService } from "./exam-prep.service";
import { WeakTopicModule } from "../weak-topics/weak-topic.module";
import { StreakModule } from "../streaks/streak.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([ExamPrepSession, QuestionAttempt]),
    WeakTopicModule,
    StreakModule,
  ],
  providers: [ExamPrepService],
  exports: [ExamPrepService],
})
export class ExamPrepModule {}
