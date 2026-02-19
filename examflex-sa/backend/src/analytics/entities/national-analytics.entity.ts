import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from "typeorm";

@Entity("national_analytics")
export class NationalAnalytics {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ unique: true })
  year: number;

  @Column({ name: "total_schools", nullable: true })
  totalSchools: number;

  @Column({ name: "total_learners", nullable: true })
  totalLearners: number;

  @Column({ name: "total_wrote", nullable: true })
  totalWrote: number;

  @Column({
    name: "pass_rate",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  passRate: number;

  @Column({
    name: "male_pass_rate",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  malePassRate: number;

  @Column({
    name: "female_pass_rate",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  femalePassRate: number;

  @Column({
    name: "mathematics_pass_rate",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  mathematicsPassRate: number;

  @Column({
    name: "physical_sciences_pass_rate",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  physicalSciencesPassRate: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}
