import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { LlmClient, ChatMessage } from "../tutor/llm/llm-client";
import { ScrapedPaper } from "../scraper/entities/scraped-paper.entity";
import { HarvestedItem } from "../omni-harvest/entities/harvested-item.entity";

export interface ClassificationResult {
  subject: string;
  grade: number;
  examType: string;
  province: string | null;
  paperNumber: number;
  confidence: number;
  reasoning: string;
}

export interface RetryAssessment {
  shouldRetry: boolean;
  reason: string;
  suggestedStrategy: string;
}

@Injectable()
export class AiAgentService {
  private readonly logger = new Logger(AiAgentService.name);
  private readonly llm: LlmClient;

  constructor(
    @InjectRepository(ScrapedPaper)
    private readonly paperRepo: Repository<ScrapedPaper>,
    @InjectRepository(HarvestedItem)
    private readonly itemRepo: Repository<HarvestedItem>,
  ) {
    this.llm = new LlmClient({
      model: process.env.AI_AGENT_MODEL || "openai/gpt-4o-mini",
    });
  }

  async classifyContent(text: string, sourceUrl: string): Promise<ClassificationResult> {
    if (!this.llm.isConfigured) {
      return this.fallbackClassify(text, sourceUrl);
    }

    const messages: ChatMessage[] = [
      {
        role: "system",
        content: `You are an exam paper classifier for South African education. Given raw text extracted from a PDF or webpage, classify it and return JSON with these fields:
- subject: The subject name (e.g. "Mathematics", "Physical Sciences", "Life Sciences", "English", "Accounting")
- grade: The grade level (10, 11, or 12)
- examType: One of "march", "june", "september", "november", "mock", "trial", "supplementary", "final"
- province: The province name if specified, null if national
- paperNumber: 1 or 2
- confidence: 0.0 to 1.0
- reasoning: Brief explanation of classification

Return ONLY valid JSON, no markdown.`,
      },
      {
        role: "user",
        content: `Source URL: ${sourceUrl}\n\nExtracted text (first 2000 chars):\n${text.slice(0, 2000)}`,
      },
    ];

    try {
      const response = await this.llm.complete(messages, { temperature: 0.1, maxTokens: 500 });
      const cleaned = response.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      return JSON.parse(cleaned);
    } catch (err) {
      this.logger.warn(`LLM classification failed, using fallback: ${(err as Error).message}`);
      return this.fallbackClassify(text, sourceUrl);
    }
  }

  private fallbackClassify(text: string, sourceUrl: string): ClassificationResult {
    const lower = `${text} ${sourceUrl}`.toLowerCase();

    const subjects: Record<string, string[]> = {
      "Mathematics": ["math", "algebra", "geometry", "trigonometry", "calculus"],
      "Physical Sciences": ["physics", "chemistry", "physical science", "mechanics", "electro"],
      "Life Sciences": ["biology", "life science", "cells", "genetics", "ecology"],
      "English": ["english", "language", "comprehension", "essay", "grammar"],
      "Accounting": ["accounting", "financial statement", "ledger", "balance sheet"],
      "Afrikaans": ["afrikaans", "taal", "lees", "skryf"],
      "Geography": ["geography", "map", "climate", "weather"],
      "History": ["history", "apartheid", "democracy", "liberation"],
      "Business Studies": ["business", "entrepreneur", "management"],
      "Economics": ["economics", "supply", "demand", "inflation", "gdp"],
    };

    let subject = "Unknown";
    let maxMatch = 0;
    for (const [name, keywords] of Object.entries(subjects)) {
      const matches = keywords.filter((k) => lower.includes(k)).length;
      if (matches > maxMatch) { subject = name; maxMatch = matches; }
    }

    const gradeMatch = lower.match(/grade\s*(\d{1,2})/);
    const grade = gradeMatch ? parseInt(gradeMatch[1]) : 12;

    const examTypes = ["march", "june", "september", "november", "mock", "trial", "supplementary"];
    const examType = examTypes.find((t) => lower.includes(t)) || "unknown";

    const provinces = ["gauteng", "western cape", "kwazulu-natal", "eastern cape", "limpopo", "free state", "mpumalanga", "north west", "northern cape"];
    const province = provinces.find((p) => lower.includes(p)) || null;

    const paperMatch = lower.match(/paper\s*(\d)/);
    const paperNumber = paperMatch ? parseInt(paperMatch[1]) : 1;

    return { subject, grade, examType, province, paperNumber, confidence: 0.5, reasoning: "Fallback regex classification" };
  }

  async assessRetry(item: HarvestedItem, errorMessage: string): Promise<RetryAssessment> {
    if (!this.llm.isConfigured) {
      return this.fallbackRetryAssessment(errorMessage);
    }

    const messages: ChatMessage[] = [
      {
        role: "system",
        content: `You are a scraping retry advisor. Given a failed scrape attempt, decide if retrying is likely to succeed and suggest a strategy. Return JSON with:
- shouldRetry: boolean
- reason: string
- suggestedStrategy: One of "retry_same", "retry_with_delay", "try_alternative_url", "skip", "use_browser"

Return ONLY valid JSON.`,
      },
      {
        role: "user",
        content: `Item: ${item.title}\nURL: ${item.sourceUrl}\nError: ${errorMessage}\nGrade: ${item.grade}, Subject: ${item.subjectName}, Year: ${item.year}`,
      },
    ];

    try {
      const response = await this.llm.complete(messages, { temperature: 0.2, maxTokens: 300 });
      const cleaned = response.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      return JSON.parse(cleaned);
    } catch {
      return this.fallbackRetryAssessment(errorMessage);
    }
  }

  private fallbackRetryAssessment(errorMessage: string): RetryAssessment {
    const msg = errorMessage.toLowerCase();
    if (msg.includes("429") || msg.includes("rate limit")) {
      return { shouldRetry: true, reason: "Rate limited", suggestedStrategy: "retry_with_delay" };
    }
    if (msg.includes("403") || msg.includes("forbidden") || msg.includes("cloudflare")) {
      return { shouldRetry: true, reason: "Access blocked — may need browser", suggestedStrategy: "use_browser" };
    }
    if (msg.includes("404") || msg.includes("not found")) {
      return { shouldRetry: false, reason: "Page not found", suggestedStrategy: "skip" };
    }
    if (msg.includes("timeout") || msg.includes("econnrefused")) {
      return { shouldRetry: true, reason: "Network timeout", suggestedStrategy: "retry_with_delay" };
    }
    return { shouldRetry: true, reason: "Unknown error — worth one retry", suggestedStrategy: "retry_same" };
  }

  async enrichOcrText(text: string): Promise<string> {
    if (!this.llm.isConfigured || !text || text.length < 50) return text;

    const messages: ChatMessage[] = [
      {
        role: "system",
        content: `You are an exam paper text cleaner. Given raw OCR text from a South African exam paper, clean it up:
- Fix obvious OCR errors (e.g. "l" for "1", "O" for "0")
- Preserve question numbering
- Keep mathematical notation as-is
- Remove watermarks, headers/footers that are just page numbers
- Do NOT change content, only fix formatting and OCR artifacts
Return the cleaned text only.`,
      },
      {
        role: "user",
        content: text.slice(0, 4000),
      },
    ];

    try {
      return await this.llm.complete(messages, { temperature: 0.1, maxTokens: 4000 });
    } catch {
      return text;
    }
  }

  async getStats() {
    const totalPapers = await this.paperRepo.count();
    const withOcr = await this.paperRepo.createQueryBuilder("p").where("p.ocrText IS NOT NULL").getCount();
    const totalItems = await this.itemRepo.count();
    const itemsWithOcr = await this.itemRepo.createQueryBuilder("i").where("i.ocrText IS NOT NULL").getCount();
    return {
      papers: { total: totalPapers, withOcr, withoutOcr: totalPapers - withOcr },
      harvested: { total: totalItems, withOcr: itemsWithOcr, withoutOcr: totalItems - itemsWithOcr },
      llmConfigured: this.llm.isConfigured,
    };
  }
}
