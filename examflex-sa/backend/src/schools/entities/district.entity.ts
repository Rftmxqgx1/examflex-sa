import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Province } from "./province.entity";

@Entity("districts")
export class District {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ nullable: true })
  code: string;

  @Column()
  name: string;

  @Column({ name: "province_id", nullable: true })
  provinceId: string;

  @ManyToOne(() => Province, (province) => province.id, { nullable: true })
  @JoinColumn({ name: "province_id" })
  province: Province;

  @Column({ nullable: true })
  type: string;
}
