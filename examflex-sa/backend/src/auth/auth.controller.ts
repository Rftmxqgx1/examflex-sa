import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Request, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { OnboardingService } from '../users/services/onboarding.service';
import { RegisterDto, LoginDto, RefreshTokenDto, GoogleAuthDto } from './dto/auth.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly onboardingService: OnboardingService,
  ) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('google')
  @HttpCode(HttpStatus.OK)
  async googleAuth(@Body() googleDto: GoogleAuthDto) {
    return this.authService.googleAuth({
      googleId: googleDto.googleId,
      email: googleDto.email,
      firstName: googleDto.firstName,
      lastName: googleDto.lastName,
      profilePicture: googleDto.profilePicture,
    });
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refreshTokens(refreshTokenDto.refreshToken);
  }

  @Post('me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getProfile(@Request() req: any) {
    const { password, ...user } = req.user;
    return user;
  }

  @Get('onboarding/status')
  @UseGuards(JwtAuthGuard)
  async getOnboardingStatus(@Request() req: any) {
    return this.onboardingService.getOnboardingStatus(req.user.id);
  }

  @Post('onboarding/complete')
  @UseGuards(JwtAuthGuard)
  async completeOnboarding(
    @Request() req: any,
    @Body() data: {
      firstName?: string;
      lastName?: string;
      province?: string;
      city?: string;
      selectedSubjects?: string[];
      subscriptionTier?: 'STARTER' | 'PRO' | 'ELITE';
      gradeType?: string;
      currentExamPeriod?: string;
    }
  ) {
    return this.onboardingService.completeOnboarding(req.user.id, {
      ...data,
      subscriptionTier: data.subscriptionTier as any,
    });
  }

  @Get('onboarding/options')
  async getOnboardingOptions() {
    return {
      regions: this.onboardingService.getRegions(),
      subjects: this.onboardingService.getSubjects(),
      tiers: this.onboardingService.getTiers(),
      gradeTypes: this.onboardingService.getGradeTypes(),
      examPeriods: this.onboardingService.getExamPeriods(),
    };
  }
}
