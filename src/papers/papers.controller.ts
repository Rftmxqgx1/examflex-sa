import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
} from "@nestjs/common";
import { Public } from "../auth/jwt-auth.decorator";
import { PapersService } from "./papers.service";
import { CreatePaperDto } from "./dto/create-paper.dto";
import { QueryPapersDto } from "./dto/query-papers.dto";

@Controller("papers")
export class PapersController {
  constructor(private readonly papers: PapersService) {}

  @Post()
  create(@Body() dto: CreatePaperDto) {
    return this.papers.create(dto);
  }

  @Get()
  findAll(@Query() query: QueryPapersDto) {
    return this.papers.findAll(query);
  }

  @Get(":id")
  findById(@Param("id") id: string) {
    return this.papers.findById(id);
  }

  @Get("subject/:subjectCode")
  findBySubject(
    @Param("subjectCode") subjectCode: string,
    @Query("grade") grade?: string,
    @Query("year") year?: string,
  ) {
    return this.papers.findBySubject(
      subjectCode,
      grade ? parseInt(grade, 10) : undefined,
      year ? parseInt(year, 10) : undefined,
    );
  }

  @Get("year/:year")
  getByYear(@Param("year") year: string) {
    return this.papers.getByYear(parseInt(year, 10));
  }

  @Post(":id/download")
  recordDownload(
    @Param("id") id: string,
    @Body("userId") userId?: string,
    @Body("ipAddress") ipAddress?: string,
    @Body("userAgent") userAgent?: string,
  ) {
    return this.papers.recordDownload(id, userId, ipAddress, userAgent);
  }

  @Get(":id/stats")
  getPaperStats(@Param("id") id: string) {
    return this.papers.getDownloadStats(id);
  }

  @Get("stats/summary")
  getSummary() {
    return this.papers.getVolumeSummary();
  }

  @Get("stats/years")
  getYears() {
    return this.papers.getYears();
  }

  @Patch(":id/archive")
  archivePaper(@Param("id") id: string) {
    return this.papers.archivePaper(id);
  }
}
