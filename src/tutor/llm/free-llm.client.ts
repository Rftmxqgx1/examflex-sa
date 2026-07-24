import axios from "axios";

interface FreeLlmMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export class FreeLlmClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly model: string;

  constructor() {
    this.apiKey = process.env.FREELLM_API_KEY || "";
    this.baseUrl = process.env.FREELLM_BASE_URL || "http://localhost:3001/v1";
    this.model = process.env.FREELLM_MODEL || "gemma-3n-e4b-it-qat";
  }

  get isConfigured(): boolean {
    return this.apiKey.length > 0 && this.baseUrl.length > 0;
  }

  async complete(messages: FreeLlmMessage[], options: { temperature?: number; maxTokens?: number } = {}): Promise<string> {
    if (!this.isConfigured) {
      throw new Error("FreeLLM client not configured");
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}/chat/completions`,
        {
          model: this.model,
          messages,
          temperature: options.temperature ?? 0.4,
          max_tokens: options.maxTokens ?? 1500,
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 30000,
        },
      );

      return response.data?.choices?.[0]?.message?.content || "";
    } catch (error) {
      throw new Error(`FreeLLM API error: ${(error as Error).message}`);
    }
  }
}
