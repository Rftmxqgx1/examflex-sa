import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
} from "@nestjs/common";
import { SchoolAdminService } from "./school-admin.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

@Controller("school-admin")
@UseGuards(JwtAuthGuard)
export class SchoolAdminController {
  constructor(private schoolAdminService: SchoolAdminService) {}

  @Post("claim/:schoolId")
  async createClaim(
    @Request() req,
    @Param("schoolId") schoolId: string,
    @Body()
    body: {
      fullName: string;
      email: string;
      phoneNumber?: string;
      position?: string;
      idNumber?: string;
    },
  ) {
    return this.schoolAdminService.createClaim(req.user.id, schoolId, body);
  }

  @Get("claim")
  async getMyClaim(@Request() req) {
    return this.schoolAdminService.getUserClaim(req.user.id);
  }

  @Get("school/:schoolId/claims")
  async getSchoolClaims(@Param("schoolId") schoolId: string) {
    return this.schoolAdminService.getClaimsBySchool(schoolId);
  }
}
