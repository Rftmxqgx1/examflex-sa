import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { SubscriptionPlan } from "./entities/subscription-plan.entity";
import { CreatePlanDto } from "./dto/create-plan.dto";
import { DEFAULT_PLANS } from "./constants";

@Injectable()
export class SubscriptionPlanService {
  private readonly logger = new Logger(SubscriptionPlanService.name);

  constructor(
    @InjectRepository(SubscriptionPlan)
    private readonly planRepo: Repository<SubscriptionPlan>,
  ) {}

  async seedDefaults(): Promise<void> {
    try {
      for (const plan of DEFAULT_PLANS) {
        const existing = await this.planRepo.findOne({ where: { code: plan.code } });
        if (!existing) {
          const entity = this.planRepo.create(plan);
          await this.planRepo.save(entity);
          this.logger.log(`Seeded plan: ${plan.code}`);
        }
      }
    } catch (err) {
      this.logger.warn(`Seed skipped — table not ready yet: ${(err as Error).message}`);
    }
  }

  async findAll(): Promise<SubscriptionPlan[]> {
    return this.planRepo.find({ where: { isActive: true }, order: { sortOrder: "ASC" } });
  }

  async findByCode(code: string): Promise<SubscriptionPlan> {
    const plan = await this.planRepo.findOne({ where: { code } });
    if (!plan) throw new NotFoundException(`Plan "${code}" not found`);
    return plan;
  }

  async create(dto: CreatePlanDto): Promise<SubscriptionPlan> {
    const entity = this.planRepo.create(dto);
    return this.planRepo.save(entity);
  }

  async update(id: string, dto: Partial<CreatePlanDto>): Promise<SubscriptionPlan> {
    const plan = await this.planRepo.findOne({ where: { id } });
    if (!plan) throw new NotFoundException("Plan not found");
    Object.assign(plan, dto);
    return this.planRepo.save(plan);
  }

  async deactivate(id: string): Promise<void> {
    const plan = await this.planRepo.findOne({ where: { id } });
    if (!plan) throw new NotFoundException("Plan not found");
    plan.isActive = false;
    await this.planRepo.save(plan);
  }
}
