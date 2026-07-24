import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ExamPapersController } from "./exam-papers.controller";
import { ExamPapersService } from "./exam-papers.service";
import { Paper } from "../papers/entities/paper.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Paper])],
  controllers: [ExamPapersController],
  providers: [ExamPapersService],
})
export class ExamPapersModule {}
