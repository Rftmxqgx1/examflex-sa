import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from "typeorm";

export type ScrapeRunType = "full" | "incremental";
export type ScrapeRunStatus = "running" | "completed" | "failed";

@Entity("scrape_runs")
export class ScrapeRun {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ length: 20 })
  runType: ScrapeRunType;

  @Column({ length: 20, default: "running" })
  status: ScrapeRunStatus;

  @Column({ type: "jsonb", nullable: true })
  provincesScraped: string[] | null;

  @Column({ type: "int", default: 0 })
  papersFound: number;

  @Column({ type: "int", default: 0 })
  papersAdded: number;

  @Column({ type: "int", default: 0 })
  papersArchived: number;

  @Column({ type: "text", nullable: true })
  errorMessage: string | null;

  @Column({ type: "timestamptz" })
  startedAt: Date;

  @Column({ type: "timestamptz", nullable: true })
  completedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;
}
