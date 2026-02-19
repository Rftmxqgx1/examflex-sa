import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User, Subject, Question, ExamPaper, QuizAttempt, StudySchedule, Subscription } from '../types';

const API_BASE_URL = 'http://localhost:3000';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.client.interceptors.request.use(async (config) => {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          AsyncStorage.multiRemove(['token', 'user', 'isOnboarded']);
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth
  async loginWithGoogle(idToken: string): Promise<{ user: User; token: string }> {
    const { data } = await this.client.post('/auth/google', { idToken });
    return data;
  }

  async validateToken(): Promise<User> {
    const { data } = await this.client.get('/auth/validate');
    return data;
  }

  // Users
  async updateProfile(updates: Partial<User>): Promise<User> {
    const { data } = await this.client.patch('/users/profile', updates);
    return data;
  }

  async getUser(): Promise<User> {
    const { data } = await this.client.get('/users/me');
    return data;
  }

  async getReferralCode(): Promise<string> {
    const { data } = await this.client.get('/users/referral-code');
    return data.code;
  }

  async applyReferral(code: string): Promise<void> {
    await this.client.post('/users/referral/apply', { code });
  }

  // Subjects
  async getSubjects(): Promise<Subject[]> {
    const { data } = await this.client.get('/subjects');
    return data;
  }

  // Questions
  async getQuestions(filters: {
    subjectId?: string;
    gradeType?: 'hg' | 'sg';
    inputType?: 'multiple_choice' | 'keypad';
    limit?: number;
  }): Promise<Question[]> {
    const { data } = await this.client.get('/questions', { params: filters });
    return data;
  }

  // Papers
  async getPapers(filters: {
    subjectId?: string;
    year?: number;
    period?: string;
    gradeType?: 'hg' | 'sg';
  }): Promise<ExamPaper[]> {
    const { data } = await this.client.get('/papers', { params: filters });
    return data;
  }

  async getPaperById(id: string): Promise<ExamPaper> {
    const { data } = await this.client.get(`/papers/${id}`);
    return data;
  }

  // Quiz
  async submitAnswer(paperId: string, questionId: string, answer: string): Promise<{
    isCorrect: boolean;
    marksObtained: number;
    correctAnswer: string;
    explanation?: string;
  }> {
    const { data } = await this.client.post('/quiz/submit', { paperId, questionId, answer });
    return data;
  }

  async getQuizHistory(): Promise<QuizAttempt[]> {
    const { data } = await this.client.get('/quiz/history');
    return data;
  }

  // Study Schedule
  async getStudySchedule(): Promise<StudySchedule[]> {
    const { data } = await this.client.get('/schedule');
    return data;
  }

  async createStudySchedule(schedule: Partial<StudySchedule>): Promise<StudySchedule> {
    const { data } = await this.client.post('/schedule', schedule);
    return data;
  }

  async updateStudySchedule(id: string, updates: Partial<StudySchedule>): Promise<StudySchedule> {
    const { data } = await this.client.patch(`/schedule/${id}`, updates);
    return data;
  }

  // Subscription
  async getSubscription(): Promise<Subscription> {
    const { data } = await this.client.get('/subscription');
    return data;
  }

  async createSubscription(tier: string, months: number): Promise<Subscription> {
    const { data } = await this.client.post('/subscription', { tier, months });
    return data;
  }

  async cancelSubscription(): Promise<void> {
    await this.client.delete('/subscription');
  }

  // Analytics & Schools
  async searchSchools(query: string): Promise<any[]> {
    const { data } = await this.client.get('/analytics/school/search', { params: { q: query } });
    return data;
  }

  async getProvinces(): Promise<any[]> {
    const { data } = await this.client.get('/analytics/provinces');
    return data;
  }

  async getDistricts(provinceId: string): Promise<any[]> {
    const { data } = await this.client.get(`/analytics/districts/${provinceId}`);
    return data;
  }

  async getSchoolsByDistrict(districtId: string): Promise<any[]> {
    const { data } = await this.client.get(`/analytics/schools/${districtId}`);
    return data;
  }

  async getSchoolResults(schoolId: string): Promise<any[]> {
    const { data } = await this.client.get(`/analytics/school/${schoolId}/results`);
    return data;
  }

  async getMySchoolComparison(): Promise<any> {
    const { data } = await this.client.get('/analytics/my-school-comparison');
    return data;
  }

  async getDistrictRankings(year?: number): Promise<any[]> {
    const { data } = await this.client.get('/analytics/district-rankings', { params: { year } });
    return data;
  }

  async getTopSchools(provinceId?: string, year?: number): Promise<any[]> {
    const { data } = await this.client.get('/analytics/top-schools', { params: { province: provinceId, year } });
    return data;
  }

  async getNationalTrends(): Promise<any[]> {
    const { data } = await this.client.get('/analytics/national-trends');
    return data;
  }

  // School Admin
  async claimSchool(schoolId: string, data: {
    fullName: string;
    email: string;
    phoneNumber: string;
    position: string;
    idNumber?: string;
  }): Promise<any> {
    const { data: result } = await this.client.post(`/school-admin/claim/${schoolId}`, data);
    return result;
  }

  async getMySchoolClaims(): Promise<any[]> {
    const { data } = await this.client.get('/school-admin/my-claims');
    return data;
  }

  // Installation Tracking
  async registerInstallation(data: {
    installationId: string;
    platform?: string;
    osVersion?: string;
    deviceModel?: string;
    deviceManufacturer?: string;
    appVersion?: string;
    buildNumber?: string;
    source?: string;
    referrer?: string;
    campaign?: string;
    country?: string;
    region?: string;
    city?: string;
    locale?: string;
    language?: string;
    timezone?: string;
    carrier?: string;
    latitude?: number;
    longitude?: number;
  }): Promise<any> {
    const { data: result } = await this.client.post('/installations/register', data);
    return result;
  }

  async updateSession(data: { installationId: string; sessionId?: string }): Promise<any> {
    const { data: result } = await this.client.post('/installations/session', data);
    return result;
  }

  async trackEvent(data: { installationId: string; eventName: string; eventData?: Record<string, any> }): Promise<any> {
    const { data: result } = await this.client.post('/installations/event', data);
    return result;
  }

  async deactivateInstallation(installationId: string): Promise<any> {
    const { data: result } = await this.client.post('/installations/deactivate', { installationId });
    return result;
  }

  async getInstallationStats(period?: 'today' | 'week' | 'month'): Promise<any> {
    const { data } = await this.client.get('/installations/stats', { params: { period } });
    return data;
  }
}

export const api = new ApiService();
export default api;
