import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Installation } from "./entities/installation.entity";

@Injectable()
export class InstallationService {
  constructor(
    @InjectRepository(Installation)
    private installationRepository: Repository<Installation>,
  ) {}

  async register(data: {
    installationId: string;
    platform?: string;
    osVersion?: string;
    deviceModel?: string;
    appVersion?: string;
    language?: string;
    timezone?: string;
  }) {
    let installation = await this.installationRepository.findOne({
      where: { installationId: data.installationId },
    });

    if (installation) {
      installation.sessionCount += 1;
      installation.lastSessionAt = new Date();
    } else {
      installation = this.installationRepository.create({
        ...data,
        firstSessionAt: new Date(),
        lastSessionAt: new Date(),
        sessionCount: 1,
      });
    }

    return this.installationRepository.save(installation);
  }

  async getStats() {
    const total = await this.installationRepository.count();
    const active = await this.installationRepository.count({
      where: { isActive: true },
    });

    return { total, active };
  }
}
