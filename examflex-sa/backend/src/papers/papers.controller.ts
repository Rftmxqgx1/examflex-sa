import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { PapersService } from "./papers.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

@Controller("papers")
@UseGuards(JwtAuthGuard)
export class PapersController {
  constructor(private papersService: PapersService) {}

  @Get()
  async findAll(
    @Query() filters: { subject?: string; year?: number; province?: string },
  ) {
    return this.papersService.findAll(filters);
  }

  @Get("subjects")
  async getSubjects() {
    return this.papersService.getSubjects();
  }

  @Get("years")
  async getYears() {
    return this.papersService.getYears();
  }

  @Get(":id")
  async findById(@Param("id") id: string) {
    return this.papersService.findById(id);
  }
}
