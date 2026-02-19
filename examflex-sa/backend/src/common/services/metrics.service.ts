import { Injectable, Logger } from '@nestjs/common';
import { Counter, Gauge, Histogram, Registry } from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly logger = new Logger(MetricsService.name);
  public readonly registry: Registry;

  public readonly httpRequestsTotal: Counter;
  public readonly httpRequestDuration: Histogram;
  public readonly quizGenerationDuration: Histogram;
  public readonly quizSubmissionDuration: Histogram;
  public readonly activeUsers: Gauge;
  public readonly questionsProcessed: Counter;
  public readonly scrapingErrors: Counter;
  public readonly cacheHits: Counter;
  public readonly cacheMisses: Counter;

  constructor() {
    this.registry = new Registry();

    this.httpRequestsTotal = new Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'endpoint', 'status_code'],
      registers: [this.registry],
    });

    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'endpoint'],
      buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
      registers: [this.registry],
    });

    this.quizGenerationDuration = new Histogram({
      name: 'quiz_generation_duration_seconds',
      help: 'Duration of quiz generation in seconds',
      buckets: [0.05, 0.1, 0.25, 0.5, 1, 2],
      registers: [this.registry],
    });

    this.quizSubmissionDuration = new Histogram({
      name: 'quiz_submission_duration_seconds',
      help: 'Duration of quiz submission in seconds',
      buckets: [0.05, 0.1, 0.25, 0.5, 1, 2],
      registers: [this.registry],
    });

    this.activeUsers = new Gauge({
      name: 'active_users',
      help: 'Number of active users',
      registers: [this.registry],
    });

    this.questionsProcessed = new Counter({
      name: 'questions_processed_total',
      help: 'Total number of questions processed by scraper',
      labelNames: ['status'],
      registers: [this.registry],
    });

    this.scrapingErrors = new Counter({
      name: 'scraping_errors_total',
      help: 'Total number of scraping errors',
      labelNames: ['type'],
      registers: [this.registry],
    });

    this.cacheHits = new Counter({
      name: 'cache_hits_total',
      help: 'Total number of cache hits',
      registers: [this.registry],
    });

    this.cacheMisses = new Counter({
      name: 'cache_misses_total',
      help: 'Total number of cache misses',
      registers: [this.registry],
    });

    this.logger.log('Metrics service initialized');
  }

  async getMetrics(): Promise<string> {
    return this.registry.metrics();
  }

  async getMetricsAsJson(): Promise<Record<string, any>> {
    return this.registry.getMetricsAsJSON();
  }
}
