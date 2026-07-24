import { Controller, Post, Get, Patch, Param, Body } from "@nestjs/common";
import { KycService } from "./kyc.service";
import { CreateStudentProfileDto } from "./dto/create-student-profile.dto";
import { UpdateStudentProfileDto } from "./dto/update-student-profile.dto";
import { AddProgressDto } from "./dto/add-progress.dto";

@Controller("kyc")
export class KycController {
  constructor(private readonly kyc: KycService) {}

  @Post("profile")
  createProfile(@Body("userId") userId: string, @Body() dto: CreateStudentProfileDto) {
    return this.kyc.createProfile(userId, dto);
  }

  @Get("profile/:userId")
  getProfileByUserId(@Param("userId") userId: string) {
    return this.kyc.getProfileByUserId(userId);
  }

  @Patch("profile/:id")
  updateProfile(@Param("id") id: string, @Body() dto: UpdateStudentProfileDto) {
    return this.kyc.updateProfile(id, dto);
  }

  @Post("profile/:id/progress")
  addProgress(@Param("id") id: string, @Body() dto: AddProgressDto) {
    return this.kyc.addProgress(id, dto);
  }

  @Get("profile/:id/progress")
  getProgress(@Param("id") id: string) {
    return this.kyc.getProgress(id);
  }

  @Get("profile/:id/summary")
  getSubjectSummary(@Param("id") id: string) {
    return this.kyc.getSubjectSummary(id);
  }
}
