import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ScheduleModule } from "@nestjs/schedule";
import { AppController } from "./app.controller";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { AuthModule } from "./auth/auth.module";
import { ScraperModule } from "./scraper/scraper.module";
import { AiAgentModule } from "./ai-agent/ai-agent.module";
import { KycModule } from "./kyc/kyc.module";
import { SubscriptionModule } from "./subscription/subscription.module";
import { FeedbackModule } from "./feedback/feedback.module";
import { AiStatsModule } from "./ai-stats/ai-stats.module";
import { PapersModule } from "./papers/papers.module";
import { ExamflexScraperModule } from "./examflex-scraper/examflex-scraper.module";
import { OmniHarvestModule } from "./omni-harvest/omni-harvest.module";
import { ExamPapersModule } from "./exam-papers/exam-papers.module";
import { AdminModule } from "./admin/admin.module";
import { TutorModule } from "./tutor/tutor.module";
import { EmailModule } from "./email/email.module";
import { ReportsModule } from "./reports/reports.module";

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ".env" }),
    TypeOrmModule.forRoot({
      type: "postgres",
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT || "5432"),
      username: process.env.DB_USERNAME || "postgres",
      password: process.env.DB_PASSWORD || "postgres",
      database: process.env.DB_DATABASE || "examflex",
      autoLoadEntities: true,
      synchronize: false,
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: any) => ({
        secret: configService.get("JWT_SECRET"),
        signOptions: { expiresIn: configService.get("JWT_EXPIRATION") },
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    ScraperModule,
    AiAgentModule,
    KycModule,
    SubscriptionModule,
    FeedbackModule,
    AiStatsModule,
    PapersModule,
    ExamflexScraperModule,
    OmniHarvestModule,
    ExamPapersModule,
    ReportsModule,
    TutorModule,
    AdminModule,
    EmailModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
