import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ScheduleModule } from "@nestjs/schedule";
import { EmailController } from "./email.controller";
import { EmailService } from "./email.service";
import { TempEmail } from "./entities/temp-email.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([TempEmail]),
    ScheduleModule.forRoot(),
  ],
  controllers: [EmailController],
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
