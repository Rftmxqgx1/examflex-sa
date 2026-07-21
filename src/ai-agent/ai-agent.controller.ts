import { Controller, Post, Get, Body } from "@nestjs/common";
import { AiAgentService } from "./ai-agent.service";

@Controller("ai-agent")
export class AiAgentController {
  constructor(private readonly agentService: AiAgentService) {}

  @Post("classify")
  async classify(@Body() body: { text: string; sourceUrl: string }) {
    return this.agentService.classifyContent(body.text, body.sourceUrl);
  }

  @Post("retry-assessment")
  async retryAssessment(@Body() body: { itemId: string; errorMessage: string }) {
    return this.agentService.assessRetry(
      { title: "unknown", sourceUrl: "", grade: 0, subjectName: "", year: 0 } as any,
      body.errorMessage,
    );
  }

  @Post("enrich-ocr")
  async enrichOcr(@Body() body: { text: string }) {
    const enriched = await this.agentService.enrichOcrText(body.text);
    return { original: body.text, enriched, improved: enriched !== body.text };
  }

  @Get("stats")
  async stats() {
    return this.agentService.getStats();
  }
}
