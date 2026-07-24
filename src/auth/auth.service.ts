import { Injectable, Inject, forwardRef } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { JwtService } from "@nestjs/jwt";
import { User } from "./entities/user.entity";
import * as bcrypt from "bcryptjs";
import * as crypto from "crypto";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersRepository.findOne({ where: { email } });
    if (user && await bcrypt.compare(password, user.passwordHash)) {
      const { passwordHash, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = {
      email: user.email,
      sub: user.id,
      role: user.role || "student",
    };

    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        paidUntil: user.paidUntil,
        freeTierEndDate: user.freeTierEndDate,
      },
    };
  }

  async createStudent(data: {
    name: string;
    email: string;
    password: string;
    school: string;
    grade: number;
    freeDays?: number;
  }) {
    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(data.password, salt);

    let freeTierEndDate = new Date();
    freeTierEndDate.setDate(freeTierEndDate.getDate() + (data.freeDays || 15));

    const user = this.usersRepository.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: "student",
      school: data.school,
      grade: data.grade,
      paidUntil: null,
      freeTierEndDate,
    });

    return await this.usersRepository.save(user);
  }

  async checkAccess(user: any) {
    const now = new Date();
    let hasAccess = false;
    let reason = "";
    let paymentDue = null;

    if (user.role === "admin") {
      hasAccess = true;
      reason = "Admin access";
    } else {
      const freeTierEnd = new Date(user.freeTierEndDate);
      const paidUntil = user.paidUntil ? new Date(user.paidUntil) : null;

      if (paidUntil && paidUntil > now) {
        hasAccess = true;
        reason = "Paid subscription active";
      } else if (freeTierEnd > now) {
        hasAccess = true;
        reason = `Free tier until ${freeTierEnd.toISOString().split('T')[0]}`;
        paymentDue = freeTierEnd;
      } else {
        hasAccess = false;
        reason = "Free tier expired. Payment required.";
        const nextPayment = new Date(now);
        nextPayment.setDate(nextPayment.getDate() + 30);
        paymentDue = nextPayment;
      }
    }

    return {
      hasAccess,
      reason,
      paymentDue: paymentDue ? paymentDue.toISOString() : null,
      isFree: user.freeTierEndDate && new Date(user.freeTierEndDate) > now,
    };
  }

  async upgradeToPaid(userId: string, months: number = 12) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error("User not found");
    }

    const now = new Date();
    const paidUntil = new Date(now);
    paidUntil.setMonth(paidUntil.getMonth() + months);

    user.paidUntil = paidUntil;
    user.freeTierEndDate = null;

    return await this.usersRepository.save(user);
  }

  async calculateYearlyDiscount(monthlyAmount: number) {
    const yearlyAmount = monthlyAmount * 12;
    const discount = 0.1; // 10% discount
    const discountedYearly = yearlyAmount * (1 - discount);
    return {
      monthlyAmount,
      yearlyAmount,
      discountedYearly,
      saved: yearlyAmount - discountedYearly,
      discountPercent: discount * 100,
    };
  }
}
