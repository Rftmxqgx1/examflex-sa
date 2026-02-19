import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { SchoolAdmin } from "./entities/school-admin.entity";

@Injectable()
export class SchoolAdminService {
  constructor(
    @InjectRepository(SchoolAdmin)
    private schoolAdminRepository: Repository<SchoolAdmin>,
  ) {}

  async createClaim(
    userId: string,
    schoolId: string,
    data: {
      fullName: string;
      email: string;
      phoneNumber?: string;
      position?: string;
      idNumber?: string;
    },
  ) {
    const claim = this.schoolAdminRepository.create({
      userId,
      schoolId,
      ...data,
      status: "PENDING",
    });

    return this.schoolAdminRepository.save(claim);
  }

  async getClaimsBySchool(schoolId: string) {
    return this.schoolAdminRepository.find({
      where: { schoolId },
      order: { createdAt: "DESC" },
    });
  }

  async getUserClaim(userId: string) {
    return this.schoolAdminRepository.findOne({
      where: { userId },
      order: { createdAt: "DESC" },
    });
  }

  async approveClaim(id: string) {
    await this.schoolAdminRepository.update(id, {
      status: "APPROVED",
      reviewedAt: new Date(),
    });
  }

  async rejectClaim(id: string, reason: string) {
    await this.schoolAdminRepository.update(id, {
      status: "REJECTED",
      rejectionReason: reason,
      reviewedAt: new Date(),
    });
  }
}
