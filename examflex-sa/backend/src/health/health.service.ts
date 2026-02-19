import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class HealthService {
  constructor(private dataSource: DataSource) {}

  async check() {
    const checks = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: await this.checkDatabase(),
      memory: this.checkMemory(),
    };

    return checks;
  }

  private async checkDatabase(): Promise<{ status: string; latency?: number }> {
    try {
      const start = Date.now();
      await this.dataSource.query('SELECT 1');
      const latency = Date.now() - start;

      return { status: 'healthy', latency };
    } catch (error) {
      return { status: 'unhealthy' };
    }
  }

  private checkMemory(): { used: number; total: number; percentage: number } {
    const used = process.memoryUsage();
    const total = used.heapTotal;
    const percentage = Math.round((used.heapUsed / total) * 100);

    return {
      used: Math.round(used.heapUsed / 1024 / 1024),
      total: Math.round(total / 1024 / 1024),
      percentage,
    };
  }

  async getVersion() {
    return {
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      nodeVersion: process.version,
    };
  }
}
