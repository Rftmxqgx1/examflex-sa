import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';

// Simple test controller defined inline
import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { Public } from './auth/jwt-auth.decorator';
import { JwtAuthGuard } from './auth/jwt-auth.guard';

@Controller()
export class TestController {
  @Get('test-health')
  @Public()
  testHealth() {
    return { status: 'ok', service: 'examflex-sa-test', timestamp: new Date().toISOString() };
  }

  @Get('test-protected')
  testProtected() {
    return { message: 'This is a protected endpoint', user: 'authenticated' };
  }

  @Post('test-validation')
  @Public()
  testValidation(body: any) {
    return { received: body };
  }

  @Get('test-access')
  testAccess() {
    return { 
      message: 'Access control test',
      tiers: ['registered', 'starter', 'pro', 'elite'],
      features: ['pdf_access', 'interactive_quiz', 'weak_topic_engine', 'streak_tracking']
    };
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 3600000, limit: 10 }]),
    AuthModule,
  ],
  controllers: [TestController],
})
export class TestModule {}
