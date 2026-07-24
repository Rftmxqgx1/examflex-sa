import { Controller, Post, Body, HttpCode, HttpStatus, Get, UseGuards, Request, UnauthorizedException } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AuthService } from "./auth.service";
import { SignUpDto } from "./signup.dto";
import { Public } from "./jwt-auth.decorator";

@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post("signup")
  @HttpCode(HttpStatus.CREATED)
  @Public()
  async signup(@Body() signUpDto: SignUpDto) {
    const user = await this.authService.createStudent({
      name: signUpDto.name,
      email: signUpDto.email,
      password: signUpDto.password,
      school: signUpDto.school,
      grade: signUpDto.grade,
      freeDays: 15, // 15 days free as requested
    });

    const loginResponse = await this.authService.login(user);
    return {
      ...loginResponse,
      message: "Onboarding completed successfully! Your 15-day free trial has started.",
      isFreeTrial: true,
      freeDaysLeft: 15,
    };
  }

  @Post("onboard")
  @HttpCode(HttpStatus.CREATED)
  @Public()
  async onboard(@Body() signUpDto: SignUpDto) {
    const freeDays = 15;
    const user = await this.authService.createStudent({
      name: signUpDto.name,
      email: signUpDto.email,
      password: signUpDto.password,
      school: signUpDto.school,
      grade: signUpDto.grade,
      freeDays: freeDays, // 15 days free as requested
    });

    const loginResponse = await this.authService.login(user);
    return {
      ...loginResponse,
      message: "Onboarding completed successfully! Your 15-day free trial has started.",
      isFreeTrial: true,
      freeDaysLeft: freeDays,
      userId: user.id,
      subscriptionInfo: {
        monthlyFee: 50, // R50/month
        yearlyFee: 570, // R570/year with 10% discount
        yearlyDiscount: "10% off",
        paymentMethod: signUpDto.parentPhone ? "Payshap" : "Manual",
      },
    };
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @Public()
  async login(@Body() credentials: { email: string; password: string }) {
    const user = await this.authService.validateUser(credentials.email, credentials.password);
    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }
    return this.authService.login(user);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get("me")
  async getProfile(@Request() req) {
    return req.user;
  }

  @UseGuards(AuthGuard('jwt'))
  @Post("upgrade")
  async upgradeToPaid(@Request() req, @Body() data: { months?: number; yearly?: boolean }) {
    const months = data.yearly ? 12 : (data.months || 1);
    const user = await this.authService.upgradeToPaid(req.user.id, months);
    return {
      message: `Upgraded to paid plan for ${months} months (${data.yearly ? 'Yearly discount applied' : ''}).`,
      paidUntil: user.paidUntil,
    };
  }

  @UseGuards(AuthGuard('jwt'))
  @Get("billing-info")
  async getBillingInfo(@Request() req) {
    const user = req.user;
    const now = new Date();
    const paidUntil = user.paidUntil ? new Date(user.paidUntil) : null;
    const freeTierEnd = user.freeTierEndDate ? new Date(user.freeTierEndDate) : null;

    let status = "free";
    let nextPayment = null;
    let daysLeft = 0;

    if (paidUntil && paidUntil > now) {
      status = "paid";
      daysLeft = Math.ceil((paidUntil.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    } else if (freeTierEnd && freeTierEnd > now) {
      status = "free_trial";
      daysLeft = Math.ceil((freeTierEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    } else {
      status = "expired";
      const nextPaymentDate = new Date(now);
      nextPaymentDate.setDate(nextPaymentDate.getDate() + 30);
      nextPayment = nextPaymentDate.toISOString();
    }

    return {
      status,
      paidUntil: paidUntil?.toISOString(),
      freeTierEnd: freeTierEnd?.toISOString(),
      daysLeft,
      nextPayment,
      isYearlyDiscountAvailable: true,
    };
  }
}
