import {
  Controller, Post, Get, Delete, Param, Body, Req, UseGuards, HttpCode, HttpStatus,
} from "@nestjs/common";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import { Request } from "express";
import { TutorService } from "./tutor.service";
import { StartTutorialDto, StartWalkthroughDto, ChatDto, AnswerQuestionDto, GenerateNotesDto } from "./dto/tutor.dto";

@Controller("tutor")
@UseGuards(ThrottlerGuard)
export class TutorController {
  constructor(private readonly tutor: TutorService) {}

  private userId(req: Request): string {
    const user = (req as any).user;
    if (!user || !user.id) throw new Error("Unauthorized");
    return user.id as string;
  }

  @Post("tutorial")
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  startTutorial(@Req() req: Request, @Body() dto: StartTutorialDto) {
    return this.tutor.startTutorial(this.userId(req), dto);
  }

  @Post("walkthrough")
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  startWalkthrough(@Req() req: Request, @Body() dto: StartWalkthroughDto) {
    return this.tutor.startWalkthrough(this.userId(req), dto);
  }

  @Post("chat")
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  async quickChat(@Req() req: Request, @Body() dto: { message: string; subject?: string; grade?: number; context?: string }) {
    const userId = this.userId(req);
    return this.tutor.quickChat(userId, dto.message, dto.subject, dto.grade, dto.context);
  }

  @Post(":sessionId/chat")
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  chat(@Req() req: Request, @Param("sessionId") sessionId: string, @Body() dto: ChatDto) {
    return this.tutor.chat(this.userId(req), sessionId, dto);
  }

  @Post(":sessionId/answer")
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  answerQuestion(@Req() req: Request, @Param("sessionId") sessionId: string, @Body() dto: AnswerQuestionDto) {
    return this.tutor.answerQuestion(this.userId(req), sessionId, dto);
  }

  @Post("generate-notes")
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async generateNotes(@Req() req: Request, @Body() dto: GenerateNotesDto) {
    const userId = this.userId(req);
    return this.tutor.generateLearningNotes(userId, dto.content, dto.grade, dto.subject);
  }

  @Get("sessions")
  listSessions(@Req() req: Request) {
    return this.tutor.listSessions(this.userId(req));
  }

  @Get(":sessionId")
  getSession(@Req() req: Request, @Param("sessionId") sessionId: string) {
    return this.tutor.getSession(this.userId(req), sessionId);
  }

  @Delete(":sessionId")
  @HttpCode(HttpStatus.OK)
  deleteSession(@Req() req: Request, @Param("sessionId") sessionId: string) {
    return this.tutor.deleteSession(this.userId(req), sessionId);
  }
}
