import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PublicHoliday } from "../common/entities/public-holiday.entity";
import { StudentStreak, XpEvent } from "./streak.service";
import { StreakService } from "./streak.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([StudentStreak, XpEvent, PublicHoliday]),
  ],
  providers: [StreakService],
  exports: [StreakService],
})
export class StreakModule {}
