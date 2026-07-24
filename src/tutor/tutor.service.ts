/**
 * ExamFlex SA — Tutor Service
 *
 * Brings AITutorAgent (https://github.com/Ebimsv/AITutorAgent) into the ExamFlex
 * backend. It ports the agent's LangGraph workflow (tutorial generation, interactive
 * Q&A, knowledge evaluation) to a NestJS/TypeORM service backed by the same
 * OpenRouter LLM, and adds the ExamFlex-specific AI assistant: walking a student
 * through each question and formula of a harvested exam document.
 */

import { Injectable, Logger, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TutorSession, TutorMessage } from "./entities/tutor-session.entity";
import { HarvestedItem } from "../omni-harvest/entities/harvested-item.entity";
import { ScrapedPaper } from "../scraper/entities/scraped-paper.entity";
import { LlmClient, ChatMessage } from "./llm/llm-client";
import { FreeLlmClient } from "./llm/free-llm.client";
import { AitutorBridgeService } from "./llm/aitutor-bridge.service";
import { ReportsService } from "../reports/reports.service";
import {
  StartTutorialDto, StartWalkthroughDto, ChatDto, AnswerQuestionDto,
} from "./dto/tutor.dto";

const SYSTEM_TUTOR = `You are ExamFlex Tutor, an expert South African senior-phase (Grade 8-12) teaching assistant built on AITutorAgent.
You help students prepare for exams using the CAPS/IEB curriculum.
- Explain concepts clearly, step by step, at the student's level.
- Use worked examples and encourage active learning.
- Stay on the academic subject; gently redirect off-topic questions back to studying.
- When a student gives an answer, evaluate it constructively and explain the correct reasoning.
Respond in the student's language of study (default English).`;

export interface ExtractedQuestion {
  index: number;
  question: string;
  formula?: string;
}

@Injectable()
export class TutorService {
  private readonly logger = new Logger(TutorService.name);
  private readonly llm = new LlmClient();

  constructor(
    @InjectRepository(TutorSession)
    private readonly sessionRepo: Repository<TutorSession>,
    @InjectRepository(TutorMessage)
    private readonly messageRepo: Repository<TutorMessage>,
    @InjectRepository(HarvestedItem)
    private readonly itemRepo: Repository<HarvestedItem>,
    @InjectRepository(ScrapedPaper)
    private readonly paperRepo: Repository<ScrapedPaper>,
    private readonly bridge: AitutorBridgeService,
    private readonly reports: ReportsService,
  ) {}

  /* ── Tutorial (mirrors AITutorAgent "learn") ── */

  async startTutorial(userId: string, dto: StartTutorialDto): Promise<{ sessionId: string; tutorial: string }> {
    const session = await this.sessionRepo.save(
      this.sessionRepo.create({
        userId,
        subject: dto.subject,
        subjectCode: dto.subjectCode ?? null,
        grade: dto.grade ?? null,
        examType: dto.examType ?? null,
        mode: "tutorial",
        harvestedItemId: dto.harvestedItemId ?? null,
      }),
    );

    let tutorial: string;
    let externalRef: string | null = null;

    if (this.bridge.isEnabled) {
      const result = await this.bridge.startTutorial(dto.subject, session.id);
      tutorial = result.response;
      externalRef = String(result.conversationId);
    } else {
      tutorial = await this.llm.complete([
        { role: "system", content: SYSTEM_TUTOR },
        {
          role: "user",
          content:
            `Create a structured tutorial on "${dto.subject}"` +
            (dto.grade ? ` for Grade ${dto.grade}` : "") +
            (dto.subjectCode ? ` (subject code ${dto.subjectCode})` : "") +
            (dto.examType ? `, relevant to the ${dto.examType} exam period` : "") +
            `. Cover: (1) core concepts, (2) key formulas, (3) a worked example, (4) a common mistake to avoid.`,
        },
      ]);
    }

    if (externalRef) {
      session.externalRef = externalRef;
      await this.sessionRepo.save(session);
    }

    await this.messageRepo.save(
      this.messageRepo.create({ sessionId: session.id, role: "assistant", messageType: "tutorial", content: tutorial }),
    );

    return { sessionId: session.id, tutorial };
  }

  async generateLearningNotes(userId: string, content: string, grade?: number, subject?: string): Promise<string> {
    const systemPrompt = `You are ExamFlex Tutor, an expert South African senior-phase (Grade 8-12) educational content creator. You create concise, well-structured learning notes based on exam content. Use clear formatting, bullet points, and relevant examples. Include key concepts, formulas, and learning objectives. Notes should be student-friendly and easy to study from. Focus on CAPS/IEB curriculum requirements. Include pronunciation where relevant.

    Respond in the student's preferred language based on their grade level and subject. For Afrikaans subjects, include bilingual explanations where appropriate.`;

    const prompt = `Create comprehensive learning notes for Grade ${grade || '12'} ${subject || 'exam preparation'}.

Content to process: ${content}

Create structured notes in the following format:
1. Learning Objectives (1-3 clear objectives)
2. Key Concepts (with examples and formulas)
3. Worked Examples (with step-by-step solutions)
4. Common Mistakes to Avoid
5. Practice Questions/Solutions (varying difficulty)
6. [Add language-appropriate explanations and pronunciation guides]

Format with markdown, include emojis for key points, use tables where helpful, and ensure the content is study-friendly.

Output in both text and voice format - provide text for reading and indicate where voice explanation could be added.`;

    try {
      const result = await this.llm.complete([
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ], {
        model: "openai/gpt-4o-mini",
        temperature: 0.3,
        maxTokens: 2000,
      });
      return result;
    } catch (error) {
      this.logger.error("Error generating learning notes:", error);
      throw new Error("Failed to generate learning notes");
    }
  }

  async generateLearningNotesForSession(userId: string, sessionId: string, content: string, entityType: "harvestedItem" | "paper" = "harvestedItem") {
    const session = await this.sessionRepo.findOne({ where: { id: sessionId, userId } });
    if (!session) {
      throw new NotFoundException("Session not found");
    }

    const systemPrompt = `You are ExamFlex Tutor, an expert South African senior-phase (Grade 8-12) educational content creator. You create concise, well-structured learning notes based on exam content. Use clear formatting, bullet points, and relevant examples. Include key concepts, formulas, and learning objectives. Notes should be student-friendly and easy to study from.`;

    const prompt = `Create comprehensive learning notes for Grade ${session.grade || '12'} ${session.subject} (${session.subjectCode || ''}) exam content.

Content to process: ${content}

Create structured notes in the following format:
1. Learning Objectives
2. Key Concepts and Formulas
3. Worked Examples
4. Common Mistakes to Avoid
5. Practice Questions/Solutions

Focus on South African CAPS curriculum requirements.`;

    let notes: string;

    if (this.bridge.isEnabled) {
      const result = await this.bridge.generateContent(session.id, prompt, "learning-notes");
      notes = result.response;
    } else {
      notes = await this.llm.complete([
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ]);
    }

    await this.messageRepo.save(
      this.messageRepo.create({
        sessionId: session.id,
        role: "assistant",
        messageType: "learning_notes",
        content: notes,
      }),
    );

    return { notes, sessionId };
  }

  /* ── Interactive Q&A (mirrors AITutorAgent chat) ── */

  async chat(userId: string, sessionId: string, dto: ChatDto): Promise<{ reply: string; evaluation?: any }> {
    const session = await this.getSessionOrThrow(sessionId);
    if (session.userId !== userId) throw new NotFoundException("Session not found");

    const history = await this.buildHistory(sessionId);
    const userMsg = await this.messageRepo.save(
      this.messageRepo.create({ sessionId, role: "user", messageType: "question", content: dto.message }),
    );

    if (dto.evaluate) {
      const evaluation = await this.evaluateAnswer(session, history, dto.message);
      await this.messageRepo.save(
        this.messageRepo.create({
          sessionId,
          role: "assistant",
          messageType: "evaluation_feedback",
          content: evaluation.feedback,
          evaluation: { isCorrect: evaluation.isCorrect, scorePercent: evaluation.scorePercent, feedback: evaluation.feedback },
        }),
      );
      return { reply: evaluation.feedback, evaluation };
    }

    let reply: string;
    if (this.bridge.isEnabled && session.externalRef) {
      const result = await this.bridge.continueConversation(
        parseInt(session.externalRef, 10),
        dto.message,
        "question",
      );
      reply = result.response;
    } else {
      reply = await this.llm.complete([
        { role: "system", content: SYSTEM_TUTOR },
        ...history,
        { role: "user", content: dto.message },
      ]);
    }

    await this.messageRepo.save(
      this.messageRepo.create({ sessionId, role: "assistant", messageType: "answer", content: reply }),
    );
    return { reply };
  }

  /* ── Document walkthrough: go through each question and formula ── */

  async startWalkthrough(userId: string, dto: StartWalkthroughDto): Promise<{ sessionId: string; questions: ExtractedQuestion[] }> {
    let documentText = dto.documentText;
    let subject = dto.subject ?? "this document";
    let grade = dto.grade ?? null;
    let subjectCode = dto.subjectCode ?? null;
    let examType = dto.examType ?? null;
    let documentType: string | null = null;
    let relatedReportIds: string[] = [];
    let reportContext = "";

    if (!documentText && dto.harvestedItemId) {
      const item = await this.itemRepo.findOne({ where: { id: dto.harvestedItemId } });
      if (!item) throw new NotFoundException("Harvested item not found");
      subject = item.subjectName || subject;
      subjectCode = item.subjectCode ?? subjectCode;
      grade = item.grade ?? grade;
      examType = item.examType ?? examType;
      documentType = item.itemType ?? null;
      documentText = await this.resolveOcrText(item);
      if (!documentText) {
        throw new BadRequestException(
          "Harvested item has no OCR text. Provide documentText, or run the scraper OCR pipeline first.",
        );
      }
    }

    if (!documentText) {
      throw new BadRequestException("Provide either documentText or a harvestedItemId with OCR text.");
    }

    // Surface relevant immutable official DBE reports into this session's context.
    if (grade) {
      try {
        const reports = await this.reports.findRelevant({
          grade,
          subjectCode: subjectCode ?? undefined,
          examType: examType ?? undefined,
        });
        relatedReportIds = reports.map((r) => r.id);
        reportContext = relatedReportIds
          .map((id) => {
            const r = reports.find((x) => x.id === id)!;
            const parts = [`[Official ${r.department} ${r.reportType} ${r.academicYear}] ${r.title}`];
            if (r.summary && Object.keys(r.summary).length) parts.push(JSON.stringify(r.summary));
            return parts.join(" ");
          })
          .join("\n");
      } catch (err) {
        this.logger.warn(`Could not attach official reports: ${(err as Error).message}`);
      }
    }

    const session = await this.sessionRepo.save(
      this.sessionRepo.create({
        userId,
        subject,
        subjectCode,
        grade,
        examType,
        documentType,
        harvestedItemId: dto.harvestedItemId ?? null,
        relatedReportIds,
        mode: "walkthrough",
      }),
    );

    const questions = await this.extractQuestions(documentText);

    for (const q of questions) {
      const explanation = await this.explainQuestion(session, q, reportContext);
      await this.messageRepo.save(
        this.messageRepo.create({
          sessionId: session.id,
          role: "assistant",
          messageType: q.formula ? "formula_explanation" : "tutorial",
          content: explanation,
          questionIndex: q.index,
          formula: q.formula ?? null,
        }),
      );
    }

    return { sessionId: session.id, questions };
  }

  async answerQuestion(userId: string, sessionId: string, dto: AnswerQuestionDto): Promise<any> {
    const session = await this.getSessionOrThrow(sessionId);
    if (session.userId !== userId) throw new NotFoundException("Session not found");

    const explanationMsg = await this.messageRepo.findOne({
      where: { sessionId, questionIndex: dto.questionIndex },
      order: { createdAt: "ASC" },
    });
    if (!explanationMsg) throw new NotFoundException(`Question ${dto.questionIndex} not found in this session`);

    await this.messageRepo.save(
      this.messageRepo.create({
        sessionId,
        role: "user",
        messageType: "evaluation_answer",
        content: dto.answer,
        questionIndex: dto.questionIndex,
      }),
    );

    const evaluation = await this.llm.complete([
      { role: "system", content: SYSTEM_TUTOR },
      {
        role: "user",
        content:
          `The student is working on this question:\n"""${explanationMsg.content}"""\n` +
          `Their answer: "${dto.answer}".\n` +
          `Evaluate it. Be constructive. Reply in this exact format:\n` +
          `CORRECT: yes|no\nSCORE: <0-100>\nFEEDBACK: <explanation of the correct reasoning and where the student went wrong or right>`,
      },
    ]);

    const parsed = this.parseEvaluation(evaluation);
    await this.messageRepo.save(
      this.messageRepo.create({
        sessionId,
        role: "assistant",
        messageType: "evaluation_feedback",
        content: parsed.feedback,
        questionIndex: dto.questionIndex,
        evaluation: { isCorrect: parsed.isCorrect, scorePercent: parsed.scorePercent, feedback: parsed.feedback },
      }),
    );

    return parsed;
  }

  /* ── History / listing ── */

  async listSessions(userId: string, filter: { subject?: string; subjectCode?: string; grade?: number } = {}) {
    const where: any = { userId };
    if (filter.subject) where.subject = filter.subject;
    if (filter.subjectCode) where.subjectCode = filter.subjectCode;
    if (filter.grade) where.grade = filter.grade;
    const sessions = await this.sessionRepo.find({ where, order: { createdAt: "DESC" } });
    return sessions;
  }

  async getSession(userId: string, sessionId: string) {
    const session = await this.getSessionOrThrow(sessionId);
    if (session.userId !== userId) throw new NotFoundException("Session not found");
    const messages = await this.messageRepo.find({ where: { sessionId }, order: { createdAt: "ASC" } });
    return { session, messages };
  }

  async deleteSession(userId: string, sessionId: string): Promise<{ deleted: boolean }> {
    const session = await this.getSessionOrThrow(sessionId);
    if (session.userId !== userId) throw new NotFoundException("Session not found");
    await this.messageRepo.delete({ sessionId });
    await this.sessionRepo.delete({ id: sessionId });
    return { deleted: true };
  }

  /* ── Internal helpers ── */

  private async getSessionOrThrow(sessionId: string): Promise<TutorSession> {
    const session = await this.sessionRepo.findOne({ where: { id: sessionId } });
    if (!session) throw new NotFoundException("Tutor session not found");
    return session;
  }

  private async buildHistory(sessionId: string): Promise<ChatMessage[]> {
    const messages = await this.messageRepo.find({ where: { sessionId }, order: { createdAt: "ASC" } });
    return messages
      .filter((m) => m.role === "user" || m.messageType !== "evaluation_question")
      .map((m) => ({ role: m.role, content: m.content }) as ChatMessage);
  }

  private async resolveOcrText(item: HarvestedItem): Promise<string | null> {
    if (item.ocrText) return item.ocrText;
    const paper = await this.paperRepo.findOne({
      where: {
        grade: item.grade,
        subjectCode: item.subjectCode,
        year: item.year,
        examType: item.examType ?? undefined,
      },
    });
    return paper?.ocrText ?? null;
  }

  private async extractQuestions(documentText: string): Promise<ExtractedQuestion[]> {
    const raw = await this.llm.complete([
      {
        role: "system",
        content:
          "You are an exam document parser. Extract every distinct question from the paper. " +
          "Return ONLY valid JSON: an array of objects {index:number, question:string, formula:string|null}. " +
          "Put any mathematical/scientific formula found in the question into 'formula'. Do not include answers.",
      },
      { role: "user", content: documentText.slice(0, 12000) },
    ]);

    try {
      const parsed = JSON.parse(this.stripCodeFences(raw));
      if (Array.isArray(parsed)) {
        return parsed
          .map((q: any, i: number) => ({
            index: typeof q.index === "number" ? q.index : i + 1,
            question: String(q.question ?? ""),
            formula: q.formula ? String(q.formula) : undefined,
          }))
          .filter((q) => q.question.trim().length > 0);
      }
    } catch {
      this.logger.warn("Failed to parse extracted questions JSON; falling back to whole-document walkthrough.");
    }
    return [{ index: 1, question: documentText.slice(0, 4000) }];
  }

  private async explainQuestion(session: TutorSession, q: ExtractedQuestion, reportContext = ""): Promise<string> {
    const focus = q.formula ? "Pay special attention to the formula and how to apply it." : "";
    const official = reportContext
      ? `\n\nRelevant OFFICIAL DBE data the student should be aware of:\n${reportContext}\n` +
        `Reference it where useful, but keep the explanation focused on the question.`
      : "";
    return this.llm.complete([
      { role: "system", content: SYSTEM_TUTOR },
      {
        role: "user",
        content:
          `We are walking through an exam paper` +
          (session.grade ? ` for Grade ${session.grade}` : "") +
          (session.subject ? ` on ${session.subject}` : "") +
          (session.examType ? ` (${session.examType} exam period)` : "") +
          `.\n\nQuestion ${q.index}:\n"""${q.question}"""\n\n` +
          `Explain how to approach and solve this question step by step for a student. ${focus} ` +
          `Highlight the key concept being tested and any formula used.${official}`,
      },
    ]);
  }

  private async evaluateAnswer(session: TutorSession, history: ChatMessage[], studentAnswer: string) {
    const evalText = await this.llm.complete([
      { role: "system", content: SYSTEM_TUTOR },
      ...history,
      {
        role: "user",
        content:
          `The student answered: "${studentAnswer}". ` +
          `Evaluate their understanding of ${session.subject}. ` +
          `Reply in this exact format:\nCORRECT: yes|no\nSCORE: <0-100>\nFEEDBACK: <constructive feedback>`,
      },
    ]);
    return this.parseEvaluation(evalText);
  }

  private parseEvaluation(text: string): { isCorrect: boolean; scorePercent: number; feedback: string } {
    const correctMatch = text.match(/CORRECT:\s*(yes|no)/i);
    const scoreMatch = text.match(/SCORE:\s*(\d{1,3})/i);
    const feedbackMatch = text.match(/FEEDBACK:\s*([\s\S]+)/i);
    return {
      isCorrect: correctMatch ? /^yes/i.test(correctMatch[1]) : false,
      scorePercent: scoreMatch ? Math.min(100, parseInt(scoreMatch[1], 10)) : 0,
      feedback: feedbackMatch ? feedbackMatch[1].trim() : text.trim(),
    };
  }

  private stripCodeFences(raw: string): string {
    const match = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
    return match ? match[1].trim() : raw.trim();
  }

  async findSessionById(sessionId: string): Promise<TutorSession | null> {
    return this.sessionRepo.findOne({ where: { id: sessionId }, relations: ["messages"] });
  }

  async getUserSessions(userId: string): Promise<TutorSession[]> {
    return this.sessionRepo.find({
      where: { userId },
      order: { createdAt: "DESC" },
      take: 20,
    });
  }

  async saveMessage(sessionId: string, userId: string, role: "user" | "assistant", content: string): Promise<TutorMessage> {
    return this.messageRepo.save(
      this.messageRepo.create({ sessionId, role, messageType: role === "user" ? "question" : "answer", content }),
    );
  }

  async quickChat(userId: string, message: string, subject?: string, grade?: number, context?: string): Promise<string> {
    const session = await this.startTutorial(userId, { subject: subject || "General Study Help", grade: grade || 12, examType: "November" });
    const prompt = context ? `Context: ${context}\n\n${message}` : message;
    const reply = await this.llm.complete([
      { role: "system", content: SYSTEM_TUTOR },
      { role: "user", content: prompt },
    ]);
    await this.saveMessage(session.sessionId, userId, "assistant", reply);
    return reply;
  }
}
