/**
 * ExamFlex SA — Public Holiday Entity
 * Loaded from DB for streak engine (don't break streaks on SA holidays)
 */

import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("public_holidays")
export class PublicHoliday {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "date" })
  holidayDate: string; // YYYY-MM-DD

  @Column({ length: 80 })
  name: string;

  @Column({ default: false })
  observed: boolean;
}
