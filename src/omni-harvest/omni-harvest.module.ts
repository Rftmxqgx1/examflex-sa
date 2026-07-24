import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ThrottlerModule } from "@nestjs/throttler";
import { OmniHarvestController } from "./omni-harvest.controller";
import { OmniHarvestService } from "./omni-harvest.service";
import { WigoloService } from "./wigolo.service";
import { HarvestSource } from "./entities/harvest-source.entity";
import { HarvestJob } from "./entities/harvest-job.entity";
import { HarvestedItem } from "./entities/harvested-item.entity";
import { HarvestLog } from "./entities/harvest-log.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([HarvestSource, HarvestJob, HarvestedItem, HarvestLog]),
    ThrottlerModule.forRoot({ throttlers: [{ ttl: 60000, limit: 60 }] }),
  ],
  controllers: [OmniHarvestController],
  providers: [OmniHarvestService, WigoloService],
  exports: [OmniHarvestService, WigoloService],
})
export class OmniHarvestModule {}
