import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SchoolAdminController } from "./school-admin.controller";
import { SchoolAdminService } from "./school-admin.service";
import { SchoolAdmin } from "./entities/school-admin.entity";

@Module({
  imports: [TypeOrmModule.forFeature([SchoolAdmin])],
  controllers: [SchoolAdminController],
  providers: [SchoolAdminService],
  exports: [SchoolAdminService],
})
export class SchoolAdminModule {}
