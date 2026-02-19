import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { District } from "./district.entity";
import { Province } from "./province.entity";

@Entity("schools")
export class School {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "emis_number", nullable: true, unique: true })
  emisNumber: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  type: string;

  @Column({ nullable: true })
  sector: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  suburb: string;

  @Column({ nullable: true })
  town: string;

  @Column({ name: "area_code", nullable: true })
  areaCode: string;

  @Column({ name: "district_id", nullable: true })
  districtId: string;

  @ManyToOne(() => District, (district) => district.id, { nullable: true })
  @JoinColumn({ name: "district_id" })
  district: District;

  @Column({ name: "province_id", nullable: true })
  provinceId: string;

  @ManyToOne(() => Province, (province) => province.id, { nullable: true })
  @JoinColumn({ name: "province_id" })
  province: Province;

  @Column({ nullable: true })
  latitude: number;

  @Column({ nullable: true })
  longitude: number;

  @Column({ nullable: true })
  quintile: number;

  @Column({ name: "is_active", default: true })
  isActive: boolean;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}
