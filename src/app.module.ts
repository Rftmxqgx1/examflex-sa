import { Module, ValidationPipe, MiddlewareConsumer, NestModule } from "@nestjs/common";
import { APP_PIPE } from "@nestjs/core";
import { AppController } from "./app.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { User } from "./users/entities/user.entity";
import { PublicHoliday } from "./common/entities/public-holiday.entity";
import { AccessModule } from "./access/access.module";
import { WeakTopicModule } from "./weak-topics/weak-topic.module";
import { StreakModule } from "./streaks/streak.module";
import { ExamPrepModule } from "./exam-prep/exam-prep.module";
import { ExamCalendarModule } from "./exam-calendar/exam-calendar.module";
import { ScraperModule } from "./scraper/scraper.module";
import { OmniHarvestModule } from "./omni-harvest/omni-harvest.module";
import { TutorModule } from "./tutor/tutor.module";
import { ReportsModule } from "./reports/reports.module";
import { AdminModule } from "./admin/admin.module";
import { AuthModule } from "./auth/auth.module";
import { EmailModule } from "./email/email.module";
import { AiAgentModule } from "./ai-agent/ai-agent.module";
import { SecurityMiddleware } from "./common/middleware/security.middleware";
import {
  StudentTopicMastery,
} from "./weak-topics/weak-topic.service";
import { StudentStreak, XpEvent } from "./streaks/streak.service";
import {
  ExamPrepSession,
  QuestionAttempt,
} from "./exam-prep/exam-prep.service";
import {
  StudentExamSubscription,
  PushToken,
} from "./exam-calendar/exam-calendar.service";
import { ScrapedPaper } from "./scraper/universal-scraper.service";
import { HarvestSource } from "./omni-harvest/entities/harvest-source.entity";
import { HarvestJob } from "./omni-harvest/entities/harvest-job.entity";
import { HarvestedItem } from "./omni-harvest/entities/harvested-item.entity";
import { HarvestLog } from "./omni-harvest/entities/harvest-log.entity";
import { TutorSession, TutorMessage } from "./tutor/entities/tutor-session.entity";
import { OfficialReport } from "./reports/entities/official-report.entity";
import { TempEmail } from "./email/entities/temp-email.entity";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 3600000, limit: 10 }]),
    TypeOrmModule.forRoot({
      type: "postgres",
      ...(process.env.DATABASE_URL
        ? { url: process.env.DATABASE_URL }
        : {
            host: process.env.DB_HOST || "localhost",
            port: parseInt(process.env.DB_PORT || "5432", 10),
            username: process.env.DB_USERNAME || "postgres",
            password: process.env.DB_PASSWORD || "postgres",
            database: process.env.DB_DATABASE || "examflex_sa",
          }),
      entities: [
        User,
        PublicHoliday,
        StudentTopicMastery,
        StudentStreak,
        XpEvent,
        ExamPrepSession,
        QuestionAttempt,
        StudentExamSubscription,
        PushToken,
        ScrapedPaper,
        HarvestSource,
        HarvestJob,
        HarvestedItem,
        HarvestLog,
        TutorSession,
        TutorMessage,
        OfficialReport,
        TempEmail,
      ],
      synchronize: process.env.NODE_ENV !== "production",
      logging: process.env.NODE_ENV === "development",
    }),
    AuthModule,
    AccessModule,
    WeakTopicModule,
    StreakModule,
    ExamPrepModule,
    ExamCalendarModule,
    ScraperModule,
    OmniHarvestModule,
    TutorModule,
    ReportsModule,
    AdminModule,
    EmailModule,
    AiAgentModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_PIPE,
      useClass: ValidationPipe,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(SecurityMiddleware)
      .forRoutes('*');
  }
}
