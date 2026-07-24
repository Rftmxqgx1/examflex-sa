/**
 * ExamFlex SA — LLM Client
 *
 * TypeScript port of AITutorAgent's LLM_api.py (https://github.com/Ebimsv/AITutorAgent).
 * Uses the OpenAI-compatible OpenRouter chat completions endpoint so it can be
 * swapped for any OpenAI-compatible provider via env vars.
 */

import axios from "axios";
import { FreeLlmClient } from "./free-llm.client";

interface FreeLlmMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LlmOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
}

export class LlmClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly defaultModel: string;
  private readonly siteUrl: string;
  private readonly siteName: string;

  constructor(config?: {
    apiKey?: string;
    baseUrl?: string;
    model?: string;
    siteUrl?: string;
    siteName?: string;
  }) {
    this.apiKey = config?.apiKey || process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY || process.env.FREELLM_API_KEY || "";
    this.baseUrl =
      config?.baseUrl ||
      process.env.OPENROUTER_BASE_URL ||
      (process.env.OPENAI_API_KEY && !process.env.OPENROUTER_API_KEY
        ? "https://api.openai.com/v1"
        : process.env.FREELLM_BASE_URL || "https://openrouter.ai/api/v1");
    this.defaultModel = config?.model || process.env.TUTOR_MODEL || "openai/gpt-4o-mini";
    this.siteUrl = config?.siteUrl || process.env.APP_URL || "https://examflex.sa";
    this.siteName = config?.siteName || "ExamFlex SA";
  }

  get isConfigured(): boolean {
    return this.apiKey.length > 0;
  }

  async complete(messages: ChatMessage[], options: LlmOptions = {}): Promise<string> {
    if (!this.isConfigured) {
      throw new Error(
        "LLM client not configured: set OPENROUTER_API_KEY (or OPENAI_API_KEY) in the environment.",
      );
    }

    // Try to use FreeLLM if configured (API key is a good indicator)
    if (this.apiKey && this.apiKey.startsWith('freellmapi-')) {
      const freeLlm = new FreeLlmClient();
      if (freeLlm.isConfigured) {
        // Convert OpenAI-style messages to FreeLLM format
        const freeMessages: FreeLlmMessage[] = messages.map(m => ({ role: m.role, content: m.content }));
        const freeOptions = { temperature: options.temperature, maxTokens: options.maxTokens };
        return freeLlm.complete(freeMessages, freeOptions);
      }
    }

    const response = await axios.post(
      `${this.baseUrl}/chat/completions`,
      {
        model: options.model || this.defaultModel,
        messages,
        temperature: options.temperature ?? 0.4,
        top_p: options.topP ?? 1,
        max_tokens: options.maxTokens ?? 1500,
      },
      {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": this.siteUrl,
          "X-Title": this.siteName,
        },
        timeout: 60000,
      },
    );

    return response.data?.choices?.[0]?.message?.content?.trim() || "";
  }
}
