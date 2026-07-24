import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "../users/entities/user.entity";
import { AccessControlService } from "./access-control.service";

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [AccessControlService],
  exports: [AccessControlService],
})
export class AccessModule {}
