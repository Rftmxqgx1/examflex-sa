import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ThrottlerModule } from "@nestjs/throttler";
import { AuthModule } from "./auth/auth.module";
import { HealthModule } from "./health/health.module";
import { UsersModule } from "./users/users.module";
import { PapersModule } from "./papers/papers.module";
import { QuizModule } from "./quiz/quiz.module";
import { QuestionsModule } from "./questions/questions.module";
import { AnalyticsModule } from "./analytics/analytics.module";
import { SchoolsModule } from "./schools/schools.module";
import { PaymentsModule } from "./payments/payments.module";
import { SchoolAdminModule } from "./school-admin/school-admin.module";
import { SubjectsModule } from "./subjects/subjects.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath:
        process.env.NODE_ENV === "production"
          ? ".env.production"
          : ".env.development",
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: "postgres",
        host: configService.get("DB_HOST", "localhost"),
        port: configService.get("DB_PORT", 5433),
        username: configService.get("DB_USERNAME", "exam"),
        password: configService.get("DB_PASSWORD", "exam123"),
        database: configService.get("DB_NAME", "examflex"),
        entities: [__dirname + "/**/*.entity{.ts,.js}"],
        synchronize: true,
        logging: false,
        ssl: false,
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    HealthModule,
    UsersModule,
    PapersModule,
    QuizModule,
    QuestionsModule,
    AnalyticsModule,
    SchoolsModule,
    PaymentsModule,
    SchoolAdminModule,
    SubjectsModule,
  ],
})
export class AppModule {}
