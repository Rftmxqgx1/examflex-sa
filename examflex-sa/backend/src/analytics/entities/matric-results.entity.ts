import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { School } from "../../schools/entities/school.entity";

@Entity("matric_results")
export class MatricResult {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  year: number;

  @Column({ name: "school_id", nullable: true })
  schoolId: string;

  @ManyToOne(() => School, (school) => school.id, { nullable: true })
  @JoinColumn({ name: "school_id" })
  school: School;

  @Column({ default: 0 })
  enrolled: number;

  @Column({ default: 0 })
  wrote: number;

  @Column({ default: 0 })
  achieved: number;

  @Column({
    name: "pass_rate",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  passRate: number;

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

  @Column({ name: "number_of_distinctions", default: 0 })
  numberOfDistinctions: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}
