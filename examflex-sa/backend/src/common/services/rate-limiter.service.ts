import { Injectable, Logger, NestInterceptor, ExecutionContext, CallHandler, HttpException, HttpStatus } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

@Injectable()
export class RateLimiterService {
  private readonly logger = new Logger(RateLimiterService.name);
  private readonly limits: Map<string, { count: number; resetTime: number }> = new Map();

  private readonly defaults: Record<string, RateLimitConfig> = {
    login: { windowMs: 60000, maxRequests: 5 },
    quizGenerate: { windowMs: 60000, maxRequests: 30 },
    scraper: { windowMs: 60000, maxRequests: 10 },
    global: { windowMs: 60000, maxRequests: 100 },
  };

  check(key: string, endpointType: string): boolean {
    const config = this.defaults[endpointType] || this.defaults.global;
    const now = Date.now();
    const record = this.limits.get(key);

    if (!record || now > record.resetTime) {
      this.limits.set(key, {
        count: 1,
        resetTime: now + config.windowMs,
      });
      return true;
    }

    if (record.count >= config.maxRequests) {
      const retryAfter = Math.ceil((record.resetTime - now) / 1000);
      this.logger.warn(`Rate limit exceeded for ${key} on ${endpointType}. Retry after ${retryAfter}s`);
      throw new HttpException(
        `Rate limit exceeded. Try again in ${retryAfter}s`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    record.count++;
    return true;
  }

  async checkAsync(key: string, endpointType: string): Promise<boolean> {
    return this.check(key, endpointType);
  }

  reset(key: string): void {
    this.limits.delete(key);
  }
}

@Injectable()
export class RateLimitInterceptor implements NestInterceptor {
  constructor(private readonly rateLimiter: RateLimiterService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const ip = request.ip || request.connection?.remoteAddress || 'unknown';
    const userId = request.user?.id;
    const key = userId || ip;
    
    const endpoint = this.getEndpointType(request.route?.path || request.url);
    
    this.rateLimiter.check(key, endpoint);

    return next.handle();
  }

  private getEndpointType(path: string): string {
    if (path.includes('/auth/login') || path.includes('/auth/register')) {
      return 'login';
    }
    if (path.includes('/quiz/generate')) {
      return 'quizGenerate';
    }
    if (path.includes('/scraper')) {
      return 'scraper';
    }
    return 'global';
  }
}
