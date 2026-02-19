import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { QuestionsService } from "./questions.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

@Controller("questions")
@UseGuards(JwtAuthGuard)
export class QuestionsController {
  constructor(private questionsService: QuestionsService) {}

  @Get()
  async findAll(
    @Query() filters: { subject?: string; topic?: string; difficulty?: string },
  ) {
    return this.questionsService.findAll(filters);
  }

  @Get("subject/:subject")
  async getBySubject(
    @Param("subject") subject: string,
    @Query("limit") limit?: number,
  ) {
    return this.questionsService.getBySubject(
      subject,
      limit ? parseInt(limit.toString()) : 10,
    );
  }

  @Get(":id")
  async findById(@Param("id") id: string) {
    return this.questionsService.findById(id);
  }
}
