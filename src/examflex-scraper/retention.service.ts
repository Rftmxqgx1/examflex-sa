import { Injectable, Logger } from "@nestjs/common";
import { PapersService } from "../papers/papers.service";

@Injectable()
export class RetentionService {
  private readonly logger = new Logger(RetentionService.name);

  constructor(private readonly papersService: PapersService) {}

  async checkAndArchive(): Promise<{ archived: number; summary: string[] }> {
    const volume = await this.papersService.getVolumeSummary();
    const years = Object.keys(volume.byYear)
      .map(Number)
      .sort((a, b) => b - a);

    const messages: string[] = [];
    let totalArchived = 0;

    if (years.length < 2) {
      messages.push("Insufficient year data to run retention policy");
      return { archived: 0, summary: messages };
    }

    const keepYears = new Set<number>();
    const mostRecent = years[0];

    for (let i = 0; i < 3; i++) {
      if (years[i]) keepYears.add(years[i]);
    }

    const yearThreshold = 2027;
    for (const year of years) {
      if (!keepYears.has(year) && year < yearThreshold) {
        this.logger.log(`Retention policy: archiving ${year} papers (threshold: ${yearThreshold})`);
        try {
          const count = await this.papersService.bulkArchive(year);
          totalArchived += count;
          messages.push(`Archived ${count} paper(s) from ${year}`);
          this.logger.log(`Archived ${count} papers from ${year}`);
        } catch (err) {
          this.logger.error(`Failed to archive ${year}: ${err instanceof Error ? err.message : err}`);
          messages.push(`Failed to archive ${year}: ${err instanceof Error ? err.message : err}`);
        }
      }
    }

    if (totalArchived === 0) {
      messages.push("Retention policy: no papers needed archiving");
    }

    return { archived: totalArchived, summary: messages };
  }

  async getRetentionSummary(): Promise<{
    totalPapers: number;
    years: { year: number; count: number; active: number; archived: number }[];
    retentionThreshold: number;
    keepCount: number;
  }> {
    const volume = await this.papersService.getVolumeSummary();

    const years = await Promise.all(
      Object.entries(volume.byYear).map(async ([yearStr, count]) => {
        const year = Number(yearStr);
        const papers = await this.papersService.getByYear(year);
        return {
          year,
          count,
          active: papers.filter((p) => p.isActive).length,
          archived: papers.filter((p) => p.isArchived).length,
        };
      }),
    );

    years.sort((a, b) => b.year - a.year);

    return {
      totalPapers: volume.totalPapers,
      years,
      retentionThreshold: 2027,
      keepCount: 3,
    };
  }
}
