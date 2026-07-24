/**
 * ExamFlex SA — AITutorAgent Bridge
 *
 * Calls the vendored AITutorAgent Python service (tutor-agent/serve.py) when it is
 * running (AITUTOR_AGENT_URL is set), so AITutorAgent acts as the live tutor engine.
 * When the Python service is unavailable, falls back to the in-process LlmClient port.
 */

import { Injectable, Logger } from "@nestjs/common";
import axios from "axios";

export interface BridgeTutorialResult {
  conversationId: number;
  response: string;
  mode: string;
}

export interface BridgeChatResult {
  response: string;
  mode: string;
}

@Injectable()
export class AitutorBridgeService {
  private readonly logger = new Logger(AitutorBridgeService.name);
  private readonly baseUrl: string;

  constructor() {
    this.baseUrl = process.env.AITUTOR_AGENT_URL?.replace(/\/$/, "") || "";
  }

  get isEnabled(): boolean {
    return this.baseUrl.length > 0;
  }

  async startTutorial(subject: string, sessionId: string): Promise<BridgeTutorialResult> {
    const res = await axios.post(
      `${this.baseUrl}/tutorial`,
      { session_id: sessionId, subject },
      { timeout: 60000 },
    );
    return res.data;
  }

  async generateContent(sessionId: string, prompt: string, contentType: string): Promise<BridgeChatResult> {
    const res = await axios.post(
      `${this.baseUrl}/generate`,
      { session_id: sessionId, prompt, content_type: contentType },
      { timeout: 60000 },
    );
    return res.data;
  }

  async continueConversation(
    conversationId: number,
    message: string,
    inputType: "question" | "evaluation_request" = "question",
  ): Promise<BridgeChatResult> {
    const res = await axios.post(
      `${this.baseUrl}/chat`,
      { conversation_id: conversationId, message, input_type: inputType },
      { timeout: 60000 },
    );
    return res.data;
  }
}
