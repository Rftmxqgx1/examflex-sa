import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
} from "@nestjs/common";
import { PaymentsService } from "./payments.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

@Controller("payments")
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post("subscribe")
  async createSubscription(
    @Request() req,
    @Body() body: { tier: string; days: number },
  ) {
    return this.paymentsService.createSubscription(
      req.user.id,
      body.tier,
      body.days,
    );
  }

  @Get("subscription")
  async getSubscription(@Request() req) {
    return this.paymentsService.getUserSubscription(req.user.id);
  }
}
