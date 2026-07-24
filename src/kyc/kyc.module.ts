import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { KycController } from "./kyc.controller";
import { KycService } from "./kyc.service";
import { StudentProfile } from "./entities/student-profile.entity";
import { ProgressRecord } from "./entities/progress-record.entity";

@Module({
  imports: [TypeOrmModule.forFeature([StudentProfile, ProgressRecord])],
  controllers: [KycController],
  providers: [KycService],
  exports: [KycService],
})
export class KycModule {}
