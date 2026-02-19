import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User, SubscriptionTier, OnboardingStep, Subject } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isOnboarded: boolean;
  onboardingStep: OnboardingStep;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setOnboardingStep: (step: OnboardingStep) => void;
  completeOnboarding: () => void;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isOnboarded: false,
  onboardingStep: 'welcome',

  setUser: (user) => set({ user }),
  
  setToken: (token) => {
    if (token) {
      AsyncStorage.setItem('token', token);
    } else {
      AsyncStorage.removeItem('token');
    }
    set({ token });
  },

  setOnboardingStep: (step) => {
    set({ onboardingStep: step });
    AsyncStorage.setItem('onboardingStep', step);
  },

  completeOnboarding: () => {
    set({ isOnboarded: true, onboardingStep: 'complete' });
    AsyncStorage.setItem('isOnboarded', 'true');
  },

  logout: async () => {
    await AsyncStorage.multiRemove(['token', 'user', 'isOnboarded', 'onboardingStep']);
    set({ user: null, token: null, isOnboarded: false, onboardingStep: 'welcome' });
  },

  initialize: async () => {
    try {
      const [token, isOnboarded, onboardingStep, userJson] = await AsyncStorage.multiGet([
        'token',
        'isOnboarded',
        'onboardingStep',
        'user',
      ]);
      
      set({
        token: token[1],
        isOnboarded: isOnboarded[1] === 'true',
        onboardingStep: (onboardingStep[1] as OnboardingStep) || 'welcome',
        user: userJson[1] ? JSON.parse(userJson[1]) : null,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
    }
  },
}));

interface AppState {
  selectedRegion: string | null;
  selectedGrade: number | null;
  selectedSubjects: Subject[];
  selectedTier: SubscriptionTier;
  gradingMode: 'strict' | 'medium' | 'lenient';
  setSelectedRegion: (region: string | null) => void;
  setSelectedGrade: (grade: number | null) => void;
  setSelectedSubjects: (subjects: Subject[]) => void;
  setSelectedTier: (tier: SubscriptionTier) => void;
  setGradingMode: (mode: 'strict' | 'medium' | 'lenient') => void;
  resetOnboarding: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedRegion: null,
  selectedGrade: null,
  selectedSubjects: [],
  selectedTier: 'starter',
  gradingMode: 'medium',

  setSelectedRegion: (region) => set({ selectedRegion: region }),
  setSelectedGrade: (grade) => set({ selectedGrade: grade }),
  setSelectedSubjects: (subjects) => set({ selectedSubjects: subjects }),
  setSelectedTier: (tier) => set({ selectedTier: tier }),
  setGradingMode: (mode) => set({ gradingMode: mode }),
  resetOnboarding: () => set({
    selectedRegion: null,
    selectedGrade: null,
    selectedSubjects: [],
    selectedTier: 'starter',
  }),
}));
