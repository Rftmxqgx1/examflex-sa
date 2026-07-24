import { Injectable, Logger, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThan } from "typeorm";
import { UserSubscription } from "./entities/user-subscription.entity";
import { SubscriptionPlan } from "./entities/subscription-plan.entity";
import { CreateSubscriptionDto } from "./dto/create-subscription.dto";
import { SubscriptionPlanService } from "./subscription-plan.service";

@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);

  constructor(
    @InjectRepository(UserSubscription)
    private readonly subRepo: Repository<UserSubscription>,
    private readonly planService: SubscriptionPlanService,
  ) {}

  async create(userId: string, dto: CreateSubscriptionDto): Promise<UserSubscription> {
    const plan = await this.planService.findByCode(dto.planCode);

    const active = await this.getActive(userId);
    if (active) {
      throw new BadRequestException("User already has an active subscription");
    }

    const now = new Date();
    const sub = this.subRepo.create({
      userId,
      planId: plan.id,
      status: "active",
      startDate: now,
      endDate: plan.durationDays ? new Date(now.getTime() + plan.durationDays * 86400000) : null,
      autoRenew: dto.autoRenew ?? true,
    });

    return this.subRepo.save(sub);
  }

  async getActive(userId: string): Promise<UserSubscription | null> {
    return this.subRepo.findOne({
      where: { userId, status: "active" },
      relations: ["plan"],
      order: { createdAt: "DESC" },
    });
  }

  async cancel(id: string): Promise<UserSubscription> {
    const sub = await this.subRepo.findOne({ where: { id } });
    if (!sub) throw new NotFoundException("Subscription not found");
    if (sub.status !== "active") throw new BadRequestException("Subscription is not active");

    sub.status = "cancelled";
    return this.subRepo.save(sub);
  }

  async renew(id: string): Promise<UserSubscription> {
    const sub = await this.subRepo.findOne({ where: { id }, relations: ["plan"] });
    if (!sub) throw new NotFoundException("Subscription not found");
    if (sub.status !== "active" && sub.status !== "expired") {
      throw new BadRequestException("Only active or expired subscriptions can be renewed");
    }

    const plan = sub.plan;
    if (!plan.durationDays) throw new BadRequestException("Cannot renew a free plan");

    sub.status = "active";
    sub.startDate = new Date();
    sub.endDate = new Date(Date.now() + plan.durationDays * 86400000);
    return this.subRepo.save(sub);
  }

  async expireExpired(): Promise<number> {
    const result = await this.subRepo.update(
      { status: "active", endDate: LessThan(new Date()) },
      { status: "expired" },
    );
    if (result.affected && result.affected > 0) {
      this.logger.log(`Expired ${result.affected} subscription(s)`);
    }
    return result.affected ?? 0;
  }

  async getAll(): Promise<UserSubscription[]> {
    return this.subRepo.find({ relations: ["plan"], order: { createdAt: "DESC" } });
  }
}
