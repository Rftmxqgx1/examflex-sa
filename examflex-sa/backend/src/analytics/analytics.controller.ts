import { Controller, Get, Post, Body, Query } from "@nestjs/common";
import { AnalyticsService } from "./analytics.service";
import { InstallationService } from "./installation.service";

@Controller("analytics")
export class AnalyticsController {
  constructor(
    private analyticsService: AnalyticsService,
    private installationService: InstallationService,
  ) {}

  @Get("national-trends")
  async getNationalTrends() {
    return this.analyticsService.getNationalTrends();
  }

  @Get("schools")
  async getSchoolRankings(
    @Query("province") province?: string,
    @Query("year") year?: number,
  ) {
    return this.analyticsService.getSchoolRankings(
      province,
      year ? parseInt(year.toString()) : undefined,
    );
  }

  @Get("installations/stats")
  async getInstallationStats() {
    return this.installationService.getStats();
  }

  @Post("installations/register")
  async registerInstallation(@Body() data: any) {
    return this.installationService.register(data);
  }
}
