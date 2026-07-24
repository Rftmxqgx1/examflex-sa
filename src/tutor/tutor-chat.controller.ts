import { Controller, Post, Body, Get, Param, Query, UseGuards, Request, HttpCode, HttpStatus, NotFoundException } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { FreeLlmClient } from "./llm/free-llm.client";
import { TutorService } from "./tutor.service";

interface ChatRequest {
  message: string;
  sessionId?: string;
  context?: string;
  subject?: string;
  grade?: number;
}

interface ChatResponse {
  response: string;
  sessionId: string;
  suggestions?: string[];
  voiceEnabled?: boolean;
}

@Controller("tutor/chat")
@UseGuards(JwtAuthGuard)
export class TutorChatController {
  private readonly freeLlm = new FreeLlmClient();
  private readonly systemPrompt = `You are ExamFlex Tutor, a friendly South African AI tutor for Grade 8-12 students. 
You help students understand their school work, explain concepts clearly, and prepare for exams using CAPS curriculum.
- Be encouraging and relatable to the student's age/grade level
- Use simple language, local examples (South African context)
- Ask follow-up questions to check understanding
- Provide step-by-step explanations
- Offer practice tips and common mistakes to avoid
- Keep responses focused and not too long`;

  constructor(private readonly tutorService: TutorService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async chat(@Request() req: any, @Body() body: ChatRequest): Promise<ChatResponse> {
    const user = req.user;
    const { message, sessionId, context, subject, grade } = body;

    let session: any = sessionId ? await this.tutorService.findSessionById(sessionId) : null;
    const userGrade = grade || session?.grade || user.grade || 12;

    if (!session) {
      const result = await this.tutorService.startTutorial(user.id, {
        subject: subject || "General Study Help",
        grade: userGrade,
        examType: "November",
      });
      session = { id: result.sessionId, subject: subject || "General Study Help", grade: userGrade };
    }

    const fullContext = context ? `Context: ${context}\n\n` : "";
    const gradeContext = `Student Grade: ${userGrade}\n`;
    const subjectContext = subject ? `Subject: ${subject}\n` : "";

    const prompt = `${fullContext}${gradeContext}${subjectContext}Student Question: ${message}`;

    let aiResponse: string;

    if (this.freeLlm.isConfigured) {
      try {
        aiResponse = await this.freeLlm.complete([
          { role: "system", content: this.systemPrompt },
          { role: "user", content: prompt },
        ]);
      } catch (error) {
        console.error("FreeLLM error:", error);
        aiResponse = this.getFallbackResponse(message, userGrade);
      }
    } else {
      aiResponse = this.getFallbackResponse(message, userGrade);
    }

    await this.tutorService.saveMessage(session.id, user.id, "user", message);
    await this.tutorService.saveMessage(session.id, user.id, "assistant", aiResponse);

    const suggestions = this.generateSuggestions(message, subject || session.subject);

    return {
      response: aiResponse,
      sessionId: session.id,
      suggestions,
      voiceEnabled: true,
    };
  }

  @Get("sessions")
  async getSessions(@Request() req: any) {
    const sessions = await this.tutorService.getUserSessions(req.user.id);
    return sessions.map(s => ({
      id: s.id,
      subject: s.subject,
      grade: s.grade,
      mode: s.mode,
      createdAt: s.createdAt,
      messageCount: s.messages?.length || 0,
    }));
  }

  @Get("session/:id")
  async getSession(@Request() req: any, @Param("id") sessionId: string) {
    const session = await this.tutorService.findSessionById(sessionId);
    if (!session || session.userId !== req.user.id) {
      throw new NotFoundException("Session not found");
    }
    return {
      id: session.id,
      subject: session.subject,
      grade: session.grade,
      mode: session.mode,
      createdAt: session.createdAt,
      messages: session.messages?.map(m => ({
        id: m.id,
        role: m.role,
        content: m.content,
        type: m.messageType,
        createdAt: m.createdAt,
      })) || [],
    };
  }

  @Post("generate-notes")
  @HttpCode(HttpStatus.OK)
  async generateNotes(@Request() req: any, @Body() body: { content: string; subject?: string; grade?: number }) {
    const { content, subject, grade } = body;
    const userGrade = grade || req.user.grade || 12;
    
    const notes = await this.tutorService.generateLearningNotes(req.user.id, content, userGrade, subject);
    return { notes };
  }

  private getFallbackResponse(message: string, grade: number): string {
    const lower = message.toLowerCase();
    
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
      return `Hey there! I'm your ExamFlex AI tutor. I can help you with any subject - Mathematics, Physical Sciences, Life Sciences, Accounting, or anything else you're studying. What would you like to work on today?`;
    }
    
    if (lower.includes("explain") || lower.includes("how") || lower.includes("what")) {
      return `Great question! Let me break that down for you step by step. 

For Grade ${grade}, here's the approach:

1. **Understand the core concept** - What's the main idea?
2. **See a worked example** - I'll show you how it's done
3. **Practice similar problems** - Build confidence

Could you share the specific topic or question you're stuck on? I'll give you a clear explanation with a South African exam-style example.`;
    }

    if (lower.includes("formula") || lower.includes("equation")) {
      return `Formulas are key! For Grade ${grade}, here are the important ones to know. 

Could you tell me which specific formula or topic you're working with? (e.g., quadratic formula, physics equations, chemistry calculations). I'll give you the formula, explain each part, and show you how to use it with a typical exam question.`;
    }

    return `I'm here to help you understand and prepare for your exams! 

Whether it's:
- **Mathematics** (algebra, geometry, calculus, statistics)
- **Physical Sciences** (physics & chemistry)
- **Life Sciences** (biology)
- **Accounting** or **Business Studies**
- **Any other subject**

Just ask me a question, share a problem you're stuck on, or tell me what topic you want to revise. I'll give you a clear, step-by-step explanation with exam-style examples.

What would you like to work on?`;
  }

  private generateSuggestions(message: string, subject: string): string[] {
    const lower = message.toLowerCase();
    const suggestions: string[] = [];

    if (lower.includes("formula") || lower.includes("equation")) {
      suggestions.push("Show me a worked example", "What are the common mistakes?", "Give me a practice problem");
    } else if (lower.includes("explain") || lower.includes("how") || lower.includes("what")) {
      suggestions.push("Give me a practice question", "What's the exam approach?", "Summarize the key points");
    } else if (lower.includes("practice") || lower.includes("exercise") || lower.includes("question")) {
      suggestions.push("Explain the solution step by step", "Show me a harder version", "What formula do I need?");
    } else {
      suggestions.push("Explain this topic", "Give me a practice question", "What are the key formulas?");
    }

    return suggestions.slice(0, 3);
  }
}