import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { 
  User, 
  SubscriptionTier, 
  OnboardingStep, 
  SOUTH_AFRICAN_REGIONS,
  NSC_SUBJECTS,
  GRADE_TYPES 
} from '../entities/user.entity';

interface OnboardingData {
  firstName?: string;
  lastName?: string;
  province?: string;
  city?: string;
  selectedSubjects?: string[];
  subscriptionTier?: SubscriptionTier;
  gradeType?: string;
  currentExamPeriod?: string;
}

@Injectable()
export class OnboardingService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async completeOnboarding(userId: string, data: OnboardingData): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    
    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (data.firstName) user.firstName = data.firstName;
    if (data.lastName) user.lastName = data.lastName;
    
    if (data.province) {
      const validProvince = SOUTH_AFRICAN_REGIONS.find(p => p.code === data.province || p.name === data.province);
      if (!validProvince) {
        throw new BadRequestException('Invalid province');
      }
      user.province = validProvince.name;
      user.onboardingStep = OnboardingStep.REGION_COMPLETE;
    }

    if (data.city) user.city = data.city;

    if (data.selectedSubjects) {
      const maxSubjects = this.getMaxSubjects(user.subscriptionTier);
      if (data.selectedSubjects.length > maxSubjects) {
        throw new BadRequestException(`Maximum ${maxSubjects} subjects allowed for your tier`);
      }
      
      for (const subject of data.selectedSubjects) {
        if (!NSC_SUBJECTS.includes(subject as any)) {
          throw new BadRequestException(`Invalid subject: ${subject}`);
        }
      }
      
      user.selectedSubjects = data.selectedSubjects;
      user.onboardingStep = OnboardingStep.SUBJECTS_COMPLETE;
    }

    if (data.subscriptionTier) {
      user.subscriptionTier = data.subscriptionTier;
      user.onboardingStep = OnboardingStep.TIER_COMPLETE;
    }

    if (data.gradeType) {
      if (!Object.values(GRADE_TYPES).includes(data.gradeType as any)) {
        throw new BadRequestException('Invalid grade type');
      }
      user.gradeType = data.gradeType;
    }

    if (data.currentExamPeriod) {
      const validPeriods = ['TERM_1', 'TERM_2', 'TERM_3', 'FINAL'];
      if (!validPeriods.includes(data.currentExamPeriod)) {
        throw new BadRequestException('Invalid exam period');
      }
      user.currentExamPeriod = data.currentExamPeriod;
      user.onboardingStep = OnboardingStep.COMPLETED;
    }

    return this.usersRepository.save(user);
  }

  async getOnboardingStatus(userId: string): Promise<{
    currentStep: OnboardingStep;
    completedSteps: string[];
    remainingSteps: string[];
    progress: number;
  }> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const allSteps = [
      { key: 'name', label: 'Name', status: !!user.firstName },
      { key: 'region', label: 'Region', status: !!user.province },
      { key: 'subjects', label: 'Subjects', status: !!(user.selectedSubjects?.length > 0) },
      { key: 'tier', label: 'Subscription', status: !!user.subscriptionTier },
      { key: 'exam', label: 'Exam Period', status: !!user.currentExamPeriod },
    ];

    const completedSteps = allSteps.filter(s => s.status).map(s => s.label);
    const remainingSteps = allSteps.filter(s => !s.status).map(s => s.label);
    const progress = Math.round((completedSteps.length / allSteps.length) * 100);

    return {
      currentStep: user.onboardingStep,
      completedSteps,
      remainingSteps,
      progress,
    };
  }

  getRegions() {
    return SOUTH_AFRICAN_REGIONS.map(r => ({
      code: r.code,
      name: r.name,
      cities: r.cities,
    }));
  }

  getSubjects() {
    return NSC_SUBJECTS;
  }

  getTiers() {
    return [
      {
        tier: SubscriptionTier.STARTER,
        name: 'Starter',
        price: 'Free',
        priceAmount: 0,
        dailyQuestions: 20,
        maxSubjects: 2,
        features: [
          '20 questions per day',
          '2 subjects',
          'Term 1 & 2 papers',
          'Basic progress tracking',
        ],
        gradient: 'from-cyan-400 to-blue-500',
        color: '#22D3EE',
      },
      {
        tier: SubscriptionTier.PRO,
        name: 'Pro',
        price: 'R49/month',
        priceAmount: 49,
        dailyQuestions: 'Unlimited',
        maxSubjects: 5,
        features: [
          'Unlimited questions',
          '5 subjects',
          'All exam periods',
          'Higher & Standard Grade',
          'Analytics dashboard',
          'No ads',
          'Offline mode',
        ],
        gradient: 'from-purple-500 to-indigo-600',
        color: '#8B5CF6',
      },
      {
        tier: SubscriptionTier.ELITE,
        name: 'Elite',
        price: 'R99/month',
        priceAmount: 99,
        dailyQuestions: 'Unlimited',
        maxSubjects: 'All',
        features: [
          'Everything in Pro',
          'All subjects',
          'AI-powered insights',
          'Priority support',
          'Early access',
          'Certificate of completion',
          'Exam readiness score',
        ],
        gradient: 'from-pink-500 to-rose-600',
        color: '#EC4899',
      },
    ];
  }

  getGradeTypes() {
    return [
      {
        type: GRADE_TYPES.HIGHER_GRADE,
        name: 'Higher Grade',
        description: 'More challenging questions for students aiming for university acceptance',
        icon: '🎯',
      },
      {
        type: GRADE_TYPES.STANDARD_GRADE,
        name: 'Standard Grade',
        description: 'Moderate difficulty suitable for all NSC learners',
        icon: '📚',
      },
    ];
  }

  getExamPeriods() {
    return [
      { value: 'TERM_1', label: 'Term 1', month: 'March', description: 'First term assessment' },
      { value: 'TERM_2', label: 'Term 2', month: 'June', description: 'Mid-year examination' },
      { value: 'TERM_3', label: 'Term 3', month: 'September', description: 'Preliminary/Trial papers' },
      { value: 'FINAL', label: 'Final', month: 'November', description: 'NSC Final Examination' },
    ];
  }

  private getMaxSubjects(tier: SubscriptionTier): number {
    switch (tier) {
      case SubscriptionTier.ELITE: return 20;
      case SubscriptionTier.PRO: return 5;
      case SubscriptionTier.STARTER: return 2;
      default: return 2;
    }
  }
}
