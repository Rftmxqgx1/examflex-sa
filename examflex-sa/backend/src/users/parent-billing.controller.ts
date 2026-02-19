import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ParentAccount, ChildSubscription, Payment, SubscriptionPlan, SubscriptionStatus } from './entities/parent-billing.entity';
import { User, SubscriptionTier } from './entities/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('parent')
@UseGuards(JwtAuthGuard)
export class ParentBillingController {
  constructor(
    @InjectRepository(ParentAccount)
    private parentRepo: Repository<ParentAccount>,
    @InjectRepository(ChildSubscription)
    private subscriptionRepo: Repository<ChildSubscription>,
    @InjectRepository(Payment)
    private paymentRepo: Repository<Payment>,
    @InjectRepository(SubscriptionPlan)
    private planRepo: Repository<SubscriptionPlan>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  @Post('register')
  async registerParent(
    @Request() req: any,
    @Body() dto: { phoneNumber?: string; idNumber?: string }
  ) {
    let parent = await this.parentRepo.findOne({
      where: { userId: req.user.id },
    });

    if (!parent) {
      parent = this.parentRepo.create({
        userId: req.user.id,
        phoneNumber: dto.phoneNumber,
        idNumber: dto.idNumber,
      });
    } else {
      parent.phoneNumber = dto.phoneNumber;
      parent.idNumber = dto.idNumber;
    }

    return this.parentRepo.save(parent);
  }

  @Get('subscription/plans')
  async getPlans() {
    return this.planRepo.find({ where: { isActive: true } });
  }

  @Post('subscription/child/:childId')
  async subscribeChild(
    @Request() req: any,
    @Param('childId') childId: string,
    @Body() dto: { planCode: string; autoRenew?: boolean }
  ) {
    const parent = await this.parentRepo.findOne({
      where: { userId: req.user.id },
    });

    if (!parent) {
      throw new Error('Parent account not found');
    }

    const child = await this.userRepo.findOne({ where: { id: childId } });
    if (!child) {
      throw new Error('Child not found');
    }

    const plan = await this.planRepo.findOne({ where: { code: dto.planCode } });
    if (!plan) {
      throw new Error('Plan not found');
    }

    const now = new Date();
    const nextBilling = new Date(now);
    nextBilling.setMonth(nextBilling.getMonth() + 1);

    const subscription = this.subscriptionRepo.create({
      parentId: parent.id,
      childId,
      tier: plan.code,
      status: SubscriptionStatus.ACTIVE,
      monthlyAmount: plan.monthlyPrice,
      startDate: now,
      endDate: nextBilling,
      nextBillingDate: nextBilling,
      autoRenew: dto.autoRenew ?? true,
      questionsAllowedToday: plan.dailyQuestions,
    });

    child.subscriptionTier = plan.code as SubscriptionTier;
    await this.userRepo.save(child);

    return this.subscriptionRepo.save(subscription);
  }

  @Get('subscriptions')
  async getParentSubscriptions(@Request() req: any) {
    const parent = await this.parentRepo.findOne({
      where: { userId: req.user.id },
    });

    if (!parent) {
      return [];
    }

    const subscriptions = await this.subscriptionRepo.find({
      where: { parentId: parent.id },
      relations: ['child'],
    });

    return subscriptions.map(sub => ({
      ...sub,
      child: {
        id: sub.child?.id,
        firstName: sub.child?.firstName,
        lastName: sub.child?.lastName,
        email: sub.child?.email,
      },
    }));
  }

  @Get('subscription/child/:childId')
  async getChildSubscription(
    @Request() req: any,
    @Param('childId') childId: string,
  ) {
    return this.subscriptionRepo.findOne({
      where: { childId },
      relations: ['parent'],
    });
  }

  @Put('subscription/:id/cancel')
  async cancelSubscription(
    @Request() req: any,
    @Param('id') id: string,
  ) {
    const parent = await this.parentRepo.findOne({
      where: { userId: req.user.id },
    });

    if (!parent) {
      throw new Error('Parent account not found');
    }

    const subscription = await this.subscriptionRepo.findOne({
      where: { id, parentId: parent.id },
    });

    if (!subscription) {
      throw new Error('Subscription not found');
    }

    subscription.status = SubscriptionStatus.CANCELLED;
    subscription.autoRenew = false;

    const child = await this.userRepo.findOne({ where: { id: subscription.childId } });
    if (child) {
      child.subscriptionTier = SubscriptionTier.STARTER;
      await this.userRepo.save(child);
    }

    return this.subscriptionRepo.save(subscription);
  }

  @Post('payment')
  async recordPayment(
    @Request() req: any,
    @Body() dto: {
      subscriptionId: string;
      amount: number;
      paymentMethod: string;
      reference: string;
    },
  ) {
    const parent = await this.parentRepo.findOne({
      where: { userId: req.user.id },
    });

    if (!parent) {
      throw new Error('Parent account not found');
    }

    const payment = this.paymentRepo.create({
      parentId: parent.id,
      childSubscriptionId: dto.subscriptionId,
      amount: dto.amount,
      paymentMethod: dto.paymentMethod as any,
      paymentReference: dto.reference,
      status: 'COMPLETED' as any,
      paidAt: new Date(),
    });

    return this.paymentRepo.save(payment);
  }

  @Get('payments')
  async getPaymentHistory(@Request() req: any) {
    const parent = await this.parentRepo.findOne({
      where: { userId: req.user.id },
    });

    if (!parent) {
      return [];
    }

    return this.paymentRepo.find({
      where: { parentId: parent.id },
      order: { createdAt: 'DESC' },
      take: 20,
    });
  }
}
