import { Controller, Get, Post, Delete, Param, Body, Query } from "@nestjs/common";
import { EmailService } from "./email.service";
import { TempEmail } from "./entities/temp-email.entity";

@Controller("email")
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post("create")
  async create(@Body("purpose") purpose?: string): Promise<TempEmail> {
    return this.emailService.createEmail(purpose);
  }

  @Get()
  async list(@Query("active") active?: string): Promise<TempEmail[]> {
    return this.emailService.listEmails(active === "true");
  }

  @Get(":id")
  async findOne(@Param("id") id: string): Promise<TempEmail> {
    return this.emailService.getEmail(id);
  }

  @Get(":id/inbox")
  async getInbox(@Param("id") id: string) {
    return this.emailService.getInbox(id);
  }

  @Delete(":id")
  async deactivate(@Param("id") id: string): Promise<{ deactivated: boolean }> {
    await this.emailService.deactivateEmail(id);
    return { deactivated: true };
  }
}
