import { Module, OnModuleInit } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SubscriptionController } from "./subscription.controller";
import { SubscriptionPlanService } from "./subscription-plan.service";
import { SubscriptionService } from "./subscription.service";
import { PaymentService } from "./payment.service";
import { SubscriptionPlan } from "./entities/subscription-plan.entity";
import { UserSubscription } from "./entities/user-subscription.entity";
import { Payment } from "./entities/payment.entity";

@Module({
  imports: [TypeOrmModule.forFeature([SubscriptionPlan, UserSubscription, Payment])],
  controllers: [SubscriptionController],
  providers: [SubscriptionPlanService, SubscriptionService, PaymentService],
  exports: [SubscriptionService, PaymentService],
})
export class SubscriptionModule implements OnModuleInit {
  constructor(private readonly planService: SubscriptionPlanService) {}

  async onModuleInit() {
    await this.planService.seedDefaults();
  }
}
