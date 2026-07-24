import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { StudentTopicMastery } from "./weak-topic.service";
import { WeakTopicService } from "./weak-topic.service";

@Module({
  imports: [TypeOrmModule.forFeature([StudentTopicMastery])],
  providers: [WeakTopicService],
  exports: [WeakTopicService],
})
export class WeakTopicModule {}
