import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ScheduleModule } from "@nestjs/schedule";
import { StudentExamSubscription, PushToken } from "./exam-calendar.service";
import { ExamCalendarService } from "./exam-calendar.service";
import { WeakTopicModule } from "../weak-topics/weak-topic.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([StudentExamSubscription, PushToken]),
    ScheduleModule.forRoot(),
    WeakTopicModule,
  ],
  providers: [ExamCalendarService],
  exports: [ExamCalendarService],
})
export class ExamCalendarModule {}
