export type SubscriptionTier = 'starter' | 'pro' | 'elite';
export type GradeType = 'hg' | 'sg';
export type InputType = 'multiple_choice' | 'keypad';
export type ExamPeriod = 'term1' | 'term2' | 'term3' | 'term4' | 'final';
export type GradingMode = 'strict' | 'medium' | 'lenient';
export type OnboardingStep = 'welcome' | 'region' | 'subjects' | 'grade' | 'tier' | 'complete';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  region: string;
  grade: number;
  subjects: string[];
  tier: SubscriptionTier;
  referralCode: string;
  referralCount: number;
  profileComplete: boolean;
  createdAt: Date;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  icon?: string;
}

export interface Question {
  id: string;
  subjectId: string;
  content: string;
  options?: string[];
  correctAnswer: string;
  gradeType: GradeType;
  inputType: InputType;
  marks: number;
  explanation?: string;
}

export interface ExamPaper {
  id: string;
  subjectId: string;
  year: number;
  period: ExamPeriod;
  gradeType: GradeType;
  questions: Question[];
}

export interface QuestionAttempt {
  id: string;
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  marksObtained: number;
  timestamp: Date;
}

export interface QuizAttempt {
  id: string;
  paperId: string;
  userId: string;
  attempts: QuestionAttempt[];
  totalMarks: number;
  completedAt?: Date;
}

export interface StudySchedule {
  id: string;
  userId: string;
  subjectId: string;
  date: Date;
  duration: number;
  completed: boolean;
}

export interface Referral {
  id: string;
  referrerId: string;
  refereeId: string;
  rewardMonths: number;
  applied: boolean;
  createdAt: Date;
}

export interface Subscription {
  id: string;
  userId: string;
  tier: SubscriptionTier;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  autoRenew: boolean;
}
