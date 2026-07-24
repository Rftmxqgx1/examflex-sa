import {
  Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards, HttpCode, HttpStatus,
} from "@nestjs/common";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import { OmniHarvestService } from "./omni-harvest.service";
import { HarvestSource } from "./entities/harvest-source.entity";
import { HarvestJob } from "./entities/harvest-job.entity";
import { HarvestedItem, ItemType, ItemStatus } from "./entities/harvested-item.entity";
import { HarvestLog } from "./entities/harvest-log.entity";

@Controller("omni-harvest")
@UseGuards(ThrottlerGuard)
export class OmniHarvestController {
  constructor(private readonly harvest: OmniHarvestService) {}

  /* ── Sources ── */

  @Get("sources")
  async listSources(@Query("active") active?: string): Promise<HarvestSource[]> {
    return this.harvest.listSources(active === "true");
  }

  @Get("sources/:id")
  async getSource(@Param("id") id: string): Promise<HarvestSource> {
    return this.harvest.getSource(id);
  }

  @Post("sources")
  async createSource(@Body() data: Partial<HarvestSource>): Promise<HarvestSource> {
    return this.harvest.createSource(data);
  }

  @Put("sources/:id")
  async updateSource(@Param("id") id: string, @Body() data: Partial<HarvestSource>): Promise<HarvestSource> {
    return this.harvest.updateSource(id, data);
  }

  @Delete("sources/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteSource(@Param("id") id: string): Promise<void> {
    return this.harvest.deleteSource(id);
  }

  @Post("sources/seed")
  async seedSources(): Promise<{ count: number }> {
    const count = await this.harvest.seedDefaultSources();
    return { count };
  }

  /* ── Jobs ── */

  @Post("jobs/:sourceId/run")
  @Throttle({ default: { limit: 5, ttl: 3600000 } })
  async runHarvest(
    @Param("sourceId") sourceId: string,
    @Body() scope?: any,
  ): Promise<{ jobId: string; discovered: number; harvested: number; skipped: number; failed: number; updated: number; duration: number }> {
    return this.harvest.harvestSource(sourceId, "manual", scope || {});
  }

  @Post("jobs/bulk-run")
  @Throttle({ default: { limit: 2, ttl: 3600000 } })
  async bulkRun(@Body() body?: { sourceIds?: string[]; scope?: any }): Promise<any> {
    return this.harvest.bulkHarvest(body?.sourceIds, "manual", body?.scope || {});
  }

  @Get("jobs")
  async listJobs(
    @Query("sourceId") sourceId?: string,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string,
  ): Promise<{ jobs: HarvestJob[]; total: number }> {
    return this.harvest.getJobs(sourceId, parseInt(limit || "20"), parseInt(offset || "0"));
  }

  @Post("jobs/:id/retry")
  async retryJob(@Param("id") id: string): Promise<any> {
    return this.harvest.retryFailedJob(id);
  }

  @Get("jobs/:id/logs")
  async getJobLogs(@Param("id") id: string, @Query("limit") limit?: string): Promise<HarvestLog[]> {
    return this.harvest.getJobLogs(id, parseInt(limit || "100"));
  }

  /* ── Items ── */

  @Get("items")
  async listItems(
    @Query("sourceId") sourceId?: string,
    @Query("grade") grade?: string,
    @Query("subjectCode") subjectCode?: string,
    @Query("year") year?: string,
    @Query("examType") examType?: string,
    @Query("province") province?: string,
    @Query("itemType") itemType?: ItemType,
    @Query("status") status?: ItemStatus,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string,
  ): Promise<{ items: HarvestedItem[]; total: number }> {
    return this.harvest.getItems({
      sourceId, grade: grade ? parseInt(grade) : undefined,
      subjectCode, year: year ? parseInt(year) : undefined,
      examType, province, itemType, status,
      limit: parseInt(limit || "50"), offset: parseInt(offset || "0"),
    });
  }

  @Get("items/:id")
  async getItem(@Param("id") id: string): Promise<HarvestedItem> {
    return this.harvest.getItem(id);
  }

  @Delete("items/:id")
  @HttpCode(HttpStatus.OK)
  async deleteItem(@Param("id") id: string): Promise<{ deleted: boolean }> {
    await this.harvest.deleteItem(id);
    return { deleted: true };
  }

  @Delete("items")
  @HttpCode(HttpStatus.OK)
  async deleteAllItems(
    @Query("confirm") confirm: string,
    @Query("sourceId") sourceId?: string,
  ): Promise<{ deleted: number }> {
    return this.harvest.deleteAllItems(confirm, sourceId);
  }

  /* ── Stats ── */

  @Get("stats")
  async getStats() {
    return this.harvest.getStats();
  }
}
