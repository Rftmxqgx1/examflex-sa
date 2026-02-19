import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PapersController } from "./papers.controller";
import { PapersService } from "./papers.service";
import { ExamPaper } from "./entities/exam-paper.entity";

@Module({
  imports: [TypeOrmModule.forFeature([ExamPaper])],
  controllers: [PapersController],
  providers: [PapersService],
  exports: [PapersService],
})
export class PapersModule {}
