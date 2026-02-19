import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SchoolsController } from "./schools.controller";
import { SchoolsService } from "./schools.service";
import { Province } from "./entities/province.entity";
import { District } from "./entities/district.entity";
import { School } from "./entities/school.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Province, District, School])],
  controllers: [SchoolsController],
  providers: [SchoolsService],
  exports: [SchoolsService],
})
export class SchoolsModule {}
