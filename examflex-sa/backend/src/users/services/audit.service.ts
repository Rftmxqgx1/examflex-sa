import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThan } from 'typeorm';
import { AuditLog, AuditAction } from '../entities/audit-log.entity';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async log(
    action: AuditAction,
    userId: string | null,
    endpoint: string,
    ipAddress: string | null,
    metadata: Record<string, any> = {},
    success: boolean = true,
  ): Promise<void> {
    try {
      const auditLog = this.auditLogRepository.create({
        userId,
        action,
        endpoint,
        ipAddress,
        metadata,
        success,
      });

      await this.auditLogRepository.save(auditLog);
    } catch (error) {
      this.logger.error(`Failed to create audit log: ${error.message}`);
    }
  }

  async getUserActivity(
    userId: string,
    days: number = 30,
  ): Promise<AuditLog[]> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    return this.auditLogRepository.find({
      where: {
        userId,
        createdAt: Between(since, new Date()),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async getFailedLogins(since: Date): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: {
        action: AuditAction.LOGIN_FAILED,
        createdAt: MoreThan(since),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async getRecentActions(action: AuditAction, limit: number = 100): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: { action },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}

function MoreThan(date: Date): any {
  return { $gt: date };
}
