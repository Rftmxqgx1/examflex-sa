import { Controller, Get, Post, Patch, Param, Body, Query } from "@nestjs/common";
import { SubscriptionPlanService } from "./subscription-plan.service";
import { SubscriptionService } from "./subscription.service";
import { PaymentService } from "./payment.service";
import { CreatePlanDto } from "./dto/create-plan.dto";
import { CreateSubscriptionDto } from "./dto/create-subscription.dto";
import { InitiatePaymentDto } from "./dto/initiate-payment.dto";

@Controller("subscription")
export class SubscriptionController {
  constructor(
    private readonly planService: SubscriptionPlanService,
    private readonly subService: SubscriptionService,
    private readonly paymentService: PaymentService,
  ) {}

  @Get("plans")
  listPlans() {
    return this.planService.findAll();
  }

  @Post("plans")
  createPlan(@Body() dto: CreatePlanDto) {
    return this.planService.create(dto);
  }

  @Patch("plans/:code")
  updatePlan(@Param("code") code: string, @Body() dto: Partial<CreatePlanDto>) {
    return this.planService.update(code, dto);
  }

  @Post("subscribe")
  subscribe(@Body("userId") userId: string, @Body() dto: CreateSubscriptionDto) {
    return this.subService.create(userId, dto);
  }

  @Get("active")
  getActive(@Query("userId") userId: string) {
    return this.subService.getActive(userId);
  }

  @Post(":id/cancel")
  cancel(@Param("id") id: string) {
    return this.subService.cancel(id);
  }

  @Post(":id/renew")
  renew(@Param("id") id: string) {
    return this.subService.renew(id);
  }

  @Post("payment/initiate")
  initiatePayment(@Body() dto: InitiatePaymentDto) {
    return this.paymentService.initiatePayment(dto);
  }

  @Post("payment/:id/complete")
  completePayment(@Param("id") id: string, @Body("reference") reference: string) {
    return this.paymentService.completePayment(id, reference);
  }

  @Get("payment/instructions")
  getPayShapInstructions() {
    return this.paymentService.getPayShapInstructions();
  }
}
