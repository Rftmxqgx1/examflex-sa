import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AnalyticsController } from "./analytics.controller";
import { AnalyticsService } from "./analytics.service";
import { InstallationService } from "./installation.service";
import { Installation } from "./entities/installation.entity";
import { Province } from "../schools/entities/province.entity";
import { District } from "../schools/entities/district.entity";
import { School } from "../schools/entities/school.entity";
import { MatricResult } from "./entities/matric-results.entity";
import { NationalAnalytics } from "./entities/national-analytics.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Installation,
      Province,
      District,
      School,
      MatricResult,
      NationalAnalytics,
    ]),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService, InstallationService],
  exports: [AnalyticsService, InstallationService],
})
export class AnalyticsModule {}
