import { Injectable, NotFoundException, BadRequestException, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Payment } from "./entities/payment.entity";
import { InitiatePaymentDto } from "./dto/initiate-payment.dto";

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
  ) {}

  async initiatePayment(dto: InitiatePaymentDto): Promise<Payment> {
    const payment = this.paymentRepo.create({
      userSubscriptionId: dto.userSubscriptionId,
      amount: dto.amount,
      currency: "ZAR",
      method: dto.method,
      status: "pending",
      notes: dto.notes || null,
    });

    if (dto.method === "payshap") {
      payment.provider = "PayShap";
      const saved = await this.paymentRepo.save(payment);
      payment.reference = `PAYSHAP-${saved.id}`;
      payment.notes = [
        dto.notes,
        "",
        "--- PayShap Payment Instructions ---",
        "Bank: Capitec",
        "Account Holder: ExamFlex SA (TBD)",
        "Reference: " + payment.reference,
        "Amount: R" + Number(dto.amount).toFixed(2),
        "Note: Send proof of payment to payments@examflex.co.za",
      ]
        .filter(Boolean)
        .join("\n");
      return this.paymentRepo.save(payment);
    }

    if (dto.method === "card") {
      payment.provider = "Card (placeholder)";
      payment.reference = `CARD-PLACEHOLDER-${Date.now()}`;
    }

    return this.paymentRepo.save(payment);
  }

  async completePayment(paymentId: string, reference: string): Promise<Payment> {
    const payment = await this.paymentRepo.findOne({ where: { id: paymentId } });
    if (!payment) throw new NotFoundException("Payment not found");
    if (payment.status !== "pending") throw new BadRequestException("Payment is not pending");

    payment.status = "completed";
    payment.reference = reference || payment.reference;
    payment.paidAt = new Date();
    return this.paymentRepo.save(payment);
  }

  async failPayment(paymentId: string, reason: string): Promise<Payment> {
    const payment = await this.paymentRepo.findOne({ where: { id: paymentId } });
    if (!payment) throw new NotFoundException("Payment not found");

    payment.status = "failed";
    payment.notes = payment.notes
      ? `${payment.notes}\nFailed: ${reason}`
      : `Failed: ${reason}`;
    return this.paymentRepo.save(payment);
  }

  async refundPayment(paymentId: string): Promise<Payment> {
    const payment = await this.paymentRepo.findOne({ where: { id: paymentId } });
    if (!payment) throw new NotFoundException("Payment not found");
    if (payment.status !== "completed") throw new BadRequestException("Only completed payments can be refunded");

    payment.status = "refunded";
    return this.paymentRepo.save(payment);
  }

  getPayShapInstructions(): Record<string, string> {
    return {
      bank: "Capitec",
      accountHolder: "ExamFlex SA (TBD)",
      accountType: "Cheque / Savings",
      reference: "Use the reference provided during payment initiation",
      note: "Send proof of payment to payments@examflex.co.za",
    };
  }

  async getPaymentHistory(userSubscriptionId: string): Promise<Payment[]> {
    return this.paymentRepo.find({
      where: { userSubscriptionId },
      order: { createdAt: "DESC" },
    });
  }
}
