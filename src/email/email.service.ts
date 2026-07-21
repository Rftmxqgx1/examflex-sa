import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TempEmail } from "./entities/temp-email.entity";
import axios from "axios";

const TEMPGBASE_URL = "https://tempgbox.net";

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(
    @InjectRepository(TempEmail)
    private readonly emailRepo: Repository<TempEmail>,
  ) {}

  async createEmail(purpose?: string): Promise<TempEmail> {
    try {
      const response = await axios.post(
        `${TEMPGBASE_URL}/api/generate_email`,
        {},
        {
          headers: {
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          },
          timeout: 30000,
        },
      );

      const data = response.data;
      const email = this.emailRepo.create({
        emailAddress: data.email,
        aliasTag: data.alias_tag,
        baseEmail: data.base_email,
        sessionId: data.session_id,
        encryptionKey: data.encryption_key,
        expiresAt: new Date(data.expires_at),
        isActive: data.is_active,
        purpose: purpose || "scraping",
        metadata: {
          timeRemaining: data.time_remaining_seconds,
        },
      });

      return this.emailRepo.save(email);
    } catch (err) {
      this.logger.error(`Failed to create temp email: ${(err as Error).message}`);
      throw err;
    }
  }

  async getInbox(emailId: string): Promise<{ messages: any[]; totalMessages: number; isActive: boolean; timeRemaining: number }> {
    const email = await this.emailRepo.findOne({ where: { id: emailId } });
    if (!email) throw new Error("Email not found");

    try {
      const response = await axios.get(`${TEMPGBASE_URL}/api/get_inbox`, {
        params: {
          email: email.emailAddress,
          session_id: email.sessionId,
          encryption_key: email.encryptionKey,
        },
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
        timeout: 15000,
      });

      const data = response.data;
      return {
        messages: data.messages || [],
        totalMessages: data.total_messages || 0,
        isActive: data.is_active,
        timeRemaining: data.time_remaining_seconds || 0,
      };
    } catch (err) {
      this.logger.error(`Failed to get inbox for ${email.emailAddress}: ${(err as Error).message}`);
      throw err;
    }
  }

  async listEmails(activeOnly = false): Promise<TempEmail[]> {
    const where = activeOnly ? { isActive: true } : {};
    return this.emailRepo.find({ where, order: { createdAt: "DESC" } });
  }

  async getEmail(id: string): Promise<TempEmail> {
    return this.emailRepo.findOneOrFail({ where: { id } });
  }

  async deactivateEmail(id: string): Promise<void> {
    await this.emailRepo.update(id, { isActive: false });
  }

  async cleanupExpired(): Promise<number> {
    const result = await this.emailRepo
      .createQueryBuilder()
      .update(TempEmail)
      .set({ isActive: false })
      .where("expiresAt < :now", { now: new Date() })
      .andWhere("isActive = true")
      .execute();
    return result.affected || 0;
  }

  async findByEmailAddress(emailAddress: string): Promise<TempEmail | null> {
    return this.emailRepo.findOne({ where: { emailAddress } });
  }
}
