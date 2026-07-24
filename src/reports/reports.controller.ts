import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  HttpCode,
} from "@nestjs/common";
import { ReportsService } from "./reports.service";
import {
  IngestReportDto,
  ReportFilterDto,
  RelevantReportsDto,
} from "./dto/report.dto";

@Controller("reports")
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  /**
   * Ingest a new immutable official report. Content is frozen on write;
   * "amending" a report means ingesting a new record into the same series.
   * Requires a valid auth token (global JwtAuthGuard).
   */
  @Post()
  @HttpCode(201)
  ingest(@Body() dto: IngestReportDto) {
    return this.reports.ingest(dto);
  }

  @Get()
  find(@Query() filter: ReportFilterDto) {
    return this.reports.find(filter);
  }

  @Post("match")
  match(@Body() dto: RelevantReportsDto) {
    return this.reports.findRelevant(dto);
  }

  @Get(":id/verify")
  verify(@Param("id") id: string) {
    return this.reports.verify(id);
  }

  @Get("series/:seriesKey/verify")
  verifySeries(@Param("seriesKey") seriesKey: string) {
    return this.reports.verifySeries(seriesKey);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.reports.findOne(id);
  }
}
