// ============================================================
// ExamFlex-SA API Client
// Base: process.env.NEXT_PUBLIC_API_URL || https://api.examflex-sa.com
// All endpoints verified against NestJS backend controllers
// Auth: JWT Bearer (access_token cookie) + httpOnly refresh cookie
// ============================================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.examflex-sa.com'

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | undefined>
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

// ── Token helpers ────────────────────────────────────────────
function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null
  const match = document.cookie.match(new RegExp('(^| )access_token=([^;]+)'))
  return match ? match[2] : null
}

async function refreshAccessToken(): Promise<boolean> {
  try {
    const token = getRefreshToken()
    if (!token) return false
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: token }),
      credentials: 'include',
    })
    if (response.ok) {
      const data = await response.json()
      if (data.accessToken) {
        document.cookie = `access_token=${data.accessToken}; path=/; max-age=900`
      }
      return true
    }
    return false
  } catch {
    return false
  }
}

function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null
  const match = document.cookie.match(new RegExp('(^| )refresh_token=([^;]+)'))
  return match ? match[2] : null
}

// ── Core request ─────────────────────────────────────────────
async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, ...fetchOptions } = options

  let url = `${API_BASE_URL}${endpoint}`
  if (params) {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') searchParams.set(k, String(v))
    })
    const qs = searchParams.toString()
    if (qs) url += `?${qs}`
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOptions.headers as Record<string, string>),
  }

  const token = getAccessToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const response = await fetch(url, { ...fetchOptions, headers, credentials: 'include' })

  if (!response.ok) {
    if (response.status === 401) {
      const refreshed = await refreshAccessToken()
      if (refreshed) return request<T>(endpoint, options)
      if (typeof window !== 'undefined') window.location.href = '/login'
    }
    const message = await response.text().catch(() => 'An error occurred')
    throw new ApiError(response.status, message)
  }

  if (response.status === 204) return {} as T
  return response.json()
}

// ── HTTP verbs ───────────────────────────────────────────────
export const api = {
  get:    <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'GET' }),
  post:   <T>(endpoint: string, data?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'POST', body: JSON.stringify(data) }),
  put:    <T>(endpoint: string, data?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'PUT', body: JSON.stringify(data) }),
  patch:  <T>(endpoint: string, data?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'PATCH', body: JSON.stringify(data) }),
  delete: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'DELETE' }),
}

// ============================================================
// AUTH API — /auth/*
// ============================================================
export const authApi = {
  /** POST /auth/login → { accessToken, refreshToken, user } */
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }),

  /** POST /auth/register → { accessToken, refreshToken, user } */
  register: (data: RegisterData) =>
    api.post<AuthResponse>('/auth/register', data),

  /** POST /auth/me (JWT required) → User */
  me: () =>
    api.post<User>('/auth/me'),

  /** POST /auth/refresh → { accessToken } */
  refresh: (refreshToken: string) =>
    api.post<{ accessToken: string }>('/auth/refresh', { refreshToken }),

  /** POST /auth/google */
  googleAuth: (data: GoogleAuthData) =>
    api.post<AuthResponse>('/auth/google', data),

  /** POST /auth/onboarding/complete */
  completeOnboarding: (data: OnboardingData) =>
    api.post<User>('/auth/onboarding/complete', data),

  /** GET /auth/onboarding/status */
  onboardingStatus: () =>
    api.get<OnboardingStatus>('/auth/onboarding/status'),

  /** GET /auth/onboarding/options */
  onboardingOptions: () =>
    api.get<OnboardingOptions>('/auth/onboarding/options'),

  logout: () => {
    if (typeof window !== 'undefined') {
      document.cookie = 'access_token=; path=/; max-age=0'
      document.cookie = 'refresh_token=; path=/; max-age=0'
    }
    return Promise.resolve()
  },
}

// ============================================================
// QUIZ API — /quiz/*
// ============================================================
export const quizApi = {
  /**
   * POST /quiz/generate
   * Body: { subject, questionCount?, topics?, includeWeakTopics?, includeUnseen?, includeMixed? }
   * Returns: { id, subject, questions[], createdAt }
   */
  generate: (payload: QuizGeneratePayload) =>
    api.post<GeneratedQuiz>('/quiz/generate', payload),

  /**
   * POST /quiz/:id/submit
   * Body: { answers: [{ questionId, userAnswer: string, timeTaken: number }] }
   * Returns: QuizResult
   */
  submit: (quizId: string, answers: QuizAnswerPayload[]) =>
    api.post<QuizResult>(`/quiz/${quizId}/submit`, { answers }),

  /** GET /quiz/:id */
  getById: (id: string) =>
    api.get<GeneratedQuiz>(`/quiz/${id}`),

  /** GET /quiz/history/all?subject=&limit= */
  history: (subject?: string, limit = 10) =>
    api.get<QuizHistoryEntry[]>('/quiz/history/all', {
      params: { subject, limit },
    }),
}

// ============================================================
// ANALYTICS API — /analytics/*
// ============================================================
export const analyticsApi = {
  /** GET /analytics/overview → user's personal dashboard data */
  overview: () =>
    api.get<AnalyticsOverview>('/analytics/overview'),

  /** GET /analytics/subject/:name */
  subject: (name: string) =>
    api.get<SubjectAnalytics>(`/analytics/subject/${encodeURIComponent(name)}`),

  /** GET /analytics/national-trends */
  nationalTrends: (years?: number[]) =>
    api.get<NationalTrend[]>('/analytics/national-trends', {
      params: years ? { years: years.join(',') } : undefined,
    }),

  /** GET /analytics/top-schools */
  topSchools: (province?: string, year?: number, limit = 10) =>
    api.get<SchoolEntry[]>('/analytics/top-schools', {
      params: { province, year, limit },
    }),

  /** GET /analytics/district-rankings */
  districtRankings: (year?: number) =>
    api.get<DistrictRanking[]>('/analytics/district-rankings', {
      params: { year },
    }),

  /** GET /analytics/provinces */
  provinces: () =>
    api.get<Province[]>('/analytics/provinces'),

  /** GET /analytics/my-school-comparison */
  mySchoolComparison: () =>
    api.get<SchoolComparison>('/analytics/my-school-comparison'),
}

// ============================================================
// PAPERS API — /papers/*
// ============================================================
export const papersApi = {
  /**
   * GET /papers?subject=&year=&examPeriod=&province=
   * Returns: ExamPaper[]
   */
  list: (filters?: PaperFilters) =>
    api.get<ExamPaper[]>('/papers', { params: filters as Record<string, string | number | undefined> }),

  /** GET /papers/filters */
  getFilters: () =>
    api.get<PaperFilterOptions>('/papers/filters'),

  /** GET /papers/subjects */
  getSubjects: () =>
    api.get<string[]>('/papers/subjects'),

  /** GET /papers/years?subject= */
  getYears: (subject?: string) =>
    api.get<number[]>('/papers/years', { params: { subject } }),

  /** GET /papers/periods */
  getPeriods: () =>
    api.get<ExamPeriod[]>('/papers/periods'),

  /** GET /papers/quick/:subject */
  quickBySubject: (subject: string) =>
    api.get<QuickPapers>(`/papers/quick/${encodeURIComponent(subject)}`),

  /** GET /papers/:id */
  getById: (id: string) =>
    api.get<ExamPaper>(`/papers/${id}`),

  /** GET /papers/:id/with-answers */
  getWithAnswers: (id: string) =>
    api.get<ExamPaperWithAnswers>(`/papers/${id}/with-answers`),
}

// ============================================================
// SUBJECTS API — /subjects/*
// ============================================================
export const subjectsApi = {
  /** GET /subjects */
  list: () => api.get<Subject[]>('/subjects'),

  /** GET /subjects/:subject/topics */
  topics: (subject: string) =>
    api.get<Topic[]>(`/subjects/${encodeURIComponent(subject)}/topics`),
}

// ============================================================
// TYPE DEFINITIONS
// ============================================================

// Auth
export type User = {
  id: string
  email: string
  firstName?: string
  lastName?: string
  name?: string
  role: 'student' | 'teacher' | 'admin'
  schoolId?: string
  avatar?: string
  province?: string
}

export type AuthResponse = {
  accessToken: string
  refreshToken?: string
  user: User
}

export type RegisterData = {
  email: string
  password: string
  firstName?: string
  lastName?: string
  name?: string
  role?: 'student' | 'teacher'
}

export type GoogleAuthData = {
  googleId: string
  email: string
  firstName?: string
  lastName?: string
  profilePicture?: string
}

export type OnboardingData = {
  firstName?: string
  lastName?: string
  province?: string
  city?: string
  selectedSubjects?: string[]
  subscriptionTier?: 'STARTER' | 'PRO' | 'ELITE'
  gradeType?: string
  currentExamPeriod?: string
}

export type OnboardingStatus = {
  completed: boolean
  step: number
}

export type OnboardingOptions = {
  regions: string[]
  subjects: string[]
  tiers: string[]
  gradeTypes: string[]
  examPeriods: string[]
}

// Quiz
export type QuizMode = 'adaptive' | 'exam'

export type QuizGeneratePayload = {
  subject: string
  questionCount?: number
  topics?: string[]
  includeWeakTopics?: boolean
  includeUnseen?: boolean
  includeMixed?: boolean
}

export type BackendQuestion = {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
  topic?: string
  difficulty?: string
  subject?: string
}

export type GeneratedQuiz = {
  id: string
  subject: string
  questions: BackendQuestion[]
  createdAt?: string
}

export type QuizAnswerPayload = {
  questionId: string
  userAnswer: string   // backend expects string answer text
  timeTaken: number    // seconds spent on this question
}

export type QuizResult = {
  score: number
  totalQuestions: number
  accuracy: number
  timeSpent?: number
  breakdown?: TopicBreakdown[]
  answers?: AnsweredQuestion[]
}

export type AnsweredQuestion = {
  questionId: string
  isCorrect: boolean
  userAnswer: string
  correctAnswer: string
  timeTaken: number
}

export type TopicBreakdown = {
  topic: string
  correct: number
  total: number
  mastery: number
}

export type QuizHistoryEntry = {
  id: string
  subject: string
  score: number
  accuracy: number
  createdAt: string
}

// Analytics
export type AnalyticsOverview = {
  readinessScore?: number
  totalQuestionsAnswered?: number
  accuracy?: number
  streak?: number
  rank?: number
  totalStudents?: number
  consistency?: number
  topicsMastered?: number
  totalTopics?: number
  weeklyProgress?: WeeklyPoint[]
  subjectProgress?: SubjectProgress[]
  recentActivity?: Activity[]
  topicBreakdown?: TopicMastery[]
}

export type WeeklyPoint = {
  day: string
  score: number
  target?: number
}

export type SubjectProgress = {
  subjectId?: string
  subject?: string
  subjectName?: string
  mastery: number
  questionsAnswered?: number
  accuracy?: number
  color?: string
}

export type Activity = {
  id: string
  type: 'quiz' | 'paper' | 'achievement'
  title: string
  timestamp: string
  score?: number
}

export type TopicMastery = {
  topic: string
  mastery: number
  questions?: number
  accuracy?: number
}

export type SubjectAnalytics = {
  subject: string
  mastery: number
  accuracy: number
  questionsAnswered: number
  topics: TopicMastery[]
}

export type NationalTrend = {
  year: number
  passRate: number
  bachelorRate?: number
}

export type SchoolEntry = {
  id: string
  name: string
  province: string
  passRate: number
  rank?: number
}

export type DistrictRanking = {
  district: string
  province: string
  passRate: number
  rank: number
  total?: number
}

export type Province = {
  id: string
  name: string
}

export type SchoolComparison = {
  school: SchoolEntry
  district?: DistrictRanking
  province?: Province
  national?: { passRate: number }
}

// Papers
export type ExamPeriodValue = 'TERM_1' | 'TERM_2' | 'TERM_3' | 'FINAL'

export type PaperFilters = {
  subject?: string
  year?: number
  examPeriod?: ExamPeriodValue
  province?: string
}

export type ExamPaper = {
  id: string
  subject?: string
  subjectId?: string
  year: number
  province?: string
  paper?: number
  title?: string
  examPeriod?: ExamPeriodValue
  hasMemo?: boolean
  url?: string
  downloads?: number
}

export type ExamPaperWithAnswers = ExamPaper & {
  questions?: BackendQuestion[]
}

export type PaperFilterOptions = {
  subjects: string[]
  years: number[]
  provinces: string[]
  examPeriods: ExamPeriod[]
}

export type ExamPeriod = {
  value: ExamPeriodValue
  label: string
  description?: string
}

export type QuickPapers = {
  term1: ExamPaper[]
  term2: ExamPaper[]
  term3: ExamPaper[]
  final: ExamPaper[]
}

// Subjects
export type Subject = {
  id: string
  name: string
  code?: string
  icon?: string
  topicCount?: number
}

export type Topic = {
  id?: string
  name: string
  subject?: string
  questionCount?: number
}
