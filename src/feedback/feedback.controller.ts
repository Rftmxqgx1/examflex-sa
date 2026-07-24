import { Controller, Get, Post, Patch, Delete, Param, Body, Query } from "@nestjs/common";
import { FeedbackService } from "./feedback.service";
import { CreateFeedbackDto } from "./dto/create-feedback.dto";
import { FeedbackType } from "./entities/feedback.entity";

@Controller("feedback")
export class FeedbackController {
  constructor(private readonly feedback: FeedbackService) {}

  @Post()
  create(@Body("userId") userId: string, @Body() dto: CreateFeedbackDto) {
    return this.feedback.create(userId, dto);
  }

  @Get()
  findAll(
    @Query("type") type?: FeedbackType,
    @Query("resolved") resolved?: string,
  ) {
    const resolvedBool = resolved !== undefined ? resolved === "true" : undefined;
    return this.feedback.findAll(type, resolvedBool);
  }

  @Get("user/:userId")
  getByUser(@Param("userId") userId: string) {
    return this.feedback.getByUser(userId);
  }

  @Get("stats")
  getStats() {
    return this.feedback.getStats();
  }

  @Patch(":id/resolve")
  resolve(@Param("id") id: string, @Body("adminNotes") adminNotes?: string) {
    return this.feedback.resolve(id, adminNotes);
  }

  @Delete(":id")
  delete(@Param("id") id: string) {
    return this.feedback.delete(id);
  }
}
