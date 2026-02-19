import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
  OneToMany,
} from "typeorm";
import * as bcrypt from "bcrypt";
import { UserSubject } from "./user-subject.entity";

export enum UserRole {
  ADMIN = "ADMIN",
  SCRAPER = "SCRAPER",
  USER = "USER",
}

export enum SubscriptionTier {
  STARTER = "STARTER",
  PRO = "PRO",
  ELITE = "ELITE",
}

export enum OnboardingStep {
  PENDING = "PENDING",
  NAME_COMPLETE = "NAME_COMPLETE",
  REGION_COMPLETE = "REGION_COMPLETE",
  SCHOOL_COMPLETE = "SCHOOL_COMPLETE",
  SUBJECTS_COMPLETE = "SUBJECTS_COMPLETE",
  TIER_COMPLETE = "TIER_COMPLETE",
  COMPLETED = "COMPLETED",
}

export const SOUTH_AFRICAN_REGIONS = [
  {
    code: "GP",
    name: "Gauteng",
    cities: ["Johannesburg", "Pretoria", "Vereeniging"],
  },
  {
    code: "KZN",
    name: "KwaZulu-Natal",
    cities: ["Durban", "Pietermaritzburg", "Richards Bay"],
  },
  {
    code: "WC",
    name: "Western Cape",
    cities: ["Cape Town", "Stellenbosch", "George"],
  },
  {
    code: "EC",
    name: "Eastern Cape",
    cities: ["Port Elizabeth", "East London", "Mthatha"],
  },
  {
    code: "LP",
    name: "Limpopo",
    cities: ["Polokwane", "Thabazimbi", "Mokopane"],
  },
  {
    code: "MP",
    name: "Mpumalanga",
    cities: ["Nelspruit", "Witbank", "Secunda"],
  },
  {
    code: "FS",
    name: "Free State",
    cities: ["Bloemfontein", "Bethlehem", "Welkom"],
  },
  {
    code: "NW",
    name: "North West",
    cities: ["Rustenburg", "Klerksdorp", "Mahikeng"],
  },
  {
    code: "NC",
    name: "Northern Cape",
    cities: ["Kimberley", "Upington", "Springbok"],
  },
] as const;

export const NSC_SUBJECTS = [
  "Mathematics",
  "Physical Sciences",
  "Life Sciences",
  "Geography",
  "History",
  "English Home Language",
  "Afrikaans First Additional",
  "Accounting",
  "Economics",
  "Business Studies",
  "Information Technology",
  "Computer Applications Technology",
  "Engineering Graphics and Design",
  "Civil Technology",
  "Electrical Technology",
  "Mechanical Technology",
  "Hospitality Studies",
  "Tourism",
  "Visual Arts",
  "Music",
] as const;

export const GRADE_TYPES = {
  HIGHER_GRADE: "HG",
  STANDARD_GRADE: "SG",
} as const;

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ nullable: true })
  firstName: string;

  @Column({ nullable: true })
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  password: string;

  @Column({ nullable: true })
  profilePicture: string;

  @Column({ nullable: true })
  googleId: string;

  @Column({
    type: "enum",
    enum: UserRole,
    default: UserRole.USER,
  })
  role: UserRole;

  @Column({
    type: "enum",
    enum: SubscriptionTier,
    default: SubscriptionTier.STARTER,
  })
  subscriptionTier: SubscriptionTier;

  @Column({
    type: "enum",
    enum: OnboardingStep,
    default: OnboardingStep.PENDING,
  })
  onboardingStep: OnboardingStep;

  @Column({ nullable: true })
  province: string;

  @Column({ nullable: true })
  city: string;

  // === NEW: School & Location Fields for Analytics ===
  @Column({ nullable: true })
  schoolName: string;

  @Column({ nullable: true })
  schoolId: string;

  @Column({ nullable: true })
  area: string;

  @Column({ nullable: true })
  areaCode: string;

  @Column({ nullable: true })
  district: string;

  @Column({ nullable: true })
  metroArea: string;

  @Column({
    type: "enum",
    enum: GRADE_TYPES,
    default: GRADE_TYPES.HIGHER_GRADE,
  })
  gradeType: string;

  @Column({ type: "simple-array", nullable: true })
  selectedSubjects: string[];

  @Column({ nullable: true })
  currentExamPeriod: string;

  @Column({ default: 0 })
  questionsUsedToday: number;

  @Column({ nullable: true })
  lastQuestionReset: Date;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isLocked: boolean;

  @Column({ nullable: true })
  lockedUntil: Date;

  @Column({ nullable: true })
  subscriptionStart: Date;

  @Column({ nullable: true })
  subscriptionEnd: Date;

  @Column({ nullable: true })
  referralCode: string;

  @Column({ default: 0 })
  streakDays: number;

  @Column({ nullable: true })
  lastActiveDate: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => UserSubject, (userSubject) => userSubject.user)
  subjects: UserSubject[];

  @BeforeInsert()
  async hashPassword() {
    if (this.password) {
      this.password = await bcrypt.hash(this.password, 12);
    }
  }

  canAccessTier(requiredTier: SubscriptionTier): boolean {
    const tierLevels = {
      [SubscriptionTier.STARTER]: 1,
      [SubscriptionTier.PRO]: 2,
      [SubscriptionTier.ELITE]: 3,
    };
    return tierLevels[this.subscriptionTier] >= tierLevels[requiredTier];
  }

  canAccessSubject(subject: string): boolean {
    if (this.subscriptionTier === SubscriptionTier.ELITE) return true;
    if (this.subscriptionTier === SubscriptionTier.PRO) {
      return (this.selectedSubjects?.length || 0) <= 5;
    }
    return (
      (this.selectedSubjects?.includes(subject) || false) &&
      (this.selectedSubjects?.length || 0) <= 2
    );
  }

  canAttemptQuestion(): boolean {
    if (this.subscriptionTier === SubscriptionTier.ELITE) return true;
    if (this.subscriptionTier === SubscriptionTier.PRO) return true;

    const today = new Date();
    if (this.lastQuestionReset) {
      const lastReset = new Date(this.lastQuestionReset);
      if (lastReset.toDateString() !== today.toDateString()) {
        return true;
      }
    }
    return this.questionsUsedToday < 20;
  }

  incrementQuestionUsage(): void {
    const today = new Date();
    if (this.lastQuestionReset) {
      const lastReset = new Date(this.lastQuestionReset);
      if (lastReset.toDateString() !== today.toDateString()) {
        this.questionsUsedToday = 1;
        this.lastQuestionReset = today;
        return;
      }
    }
    this.questionsUsedToday += 1;
  }
}
