import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Subscription } from "./entities/subscription.entity";
import { Payment } from "./entities/payment.entity";

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Subscription)
    private subscriptionRepository: Repository<Subscription>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
  ) {}

  async createSubscription(userId: string, tier: string, days: number) {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);

    const subscription = this.subscriptionRepository.create({
      userId,
      tier,
      startDate,
      endDate,
      isActive: true,
    });

    return this.subscriptionRepository.save(subscription);
  }

  async getUserSubscription(userId: string) {
    return this.subscriptionRepository.findOne({
      where: { userId, isActive: true },
      order: { endDate: "DESC" },
    });
  }

  async createPayment(
    userId: string,
    subscriptionId: string,
    amount: number,
    provider: string,
  ) {
    const payment = this.paymentRepository.create({
      userId,
      subscriptionId,
      amount,
      currency: "ZAR",
      provider,
      status: "PENDING",
    });

    return this.paymentRepository.save(payment);
  }

  async recordPaymentSuccess(transactionId: string) {
    await this.paymentRepository.update(
      { transactionId },
      { status: "COMPLETED", completedAt: new Date() },
    );
  }
}
