import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PapersService } from "./papers.service";
import { Paper } from "./entities/paper.entity";
import { PaperDownload } from "./entities/paper-download.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Paper, PaperDownload])],
  providers: [PapersService],
  exports: [PapersService],
})
export class PapersModule {}
