import { create } from 'zustand'
import {
  quizApi,
  QuizMode,
  QuizGeneratePayload,
  GeneratedQuiz,
  BackendQuestion,
  QuizResult,
  QuizAnswerPayload,
} from '@/lib/api'

// Track per-question timing
type QuestionTimer = {
  startedAt: number   // Date.now() when question was shown
}

interface QuizState {
  // Current session
  quiz: GeneratedQuiz | null
  currentQuestionIndex: number
  // answers Map: questionId → { selectedIndex, answerText, timeTaken }
  answers: Map<string, { selectedIndex: number; answerText: string; timeTaken: number }>
  timer: QuestionTimer | null
  // Feedback mode — shows explanation after each answer (adaptive)
  showFeedback: boolean
  // Result after finishQuiz
  result: QuizResult | null
  // UI state
  mode: QuizMode
  isLoading: boolean
  isSubmitting: boolean
  error: string | null

  // Actions
  startQuiz: (subject: string, mode: QuizMode, questionCount?: number) => Promise<void>
  selectAnswer: (questionId: string, selectedIndex: number) => void
  confirmAnswer: () => void         // reveal feedback for adaptive mode
  nextQuestion: () => void
  previousQuestion: () => void
  goToQuestion: (index: number) => void
  finishQuiz: () => Promise<void>
  resetQuiz: () => void
  setMode: (mode: QuizMode) => void
  clearError: () => void
}

export const useQuizStore = create<QuizState>((set, get) => ({
  quiz: null,
  currentQuestionIndex: 0,
  answers: new Map(),
  timer: null,
  showFeedback: false,
  result: null,
  mode: 'adaptive',
  isLoading: false,
  isSubmitting: false,
  error: null,

  // ── startQuiz ────────────────────────────────────────────
  startQuiz: async (subject: string, mode: QuizMode, questionCount = 10) => {
    set({ isLoading: true, error: null, result: null })
    try {
      const payload: QuizGeneratePayload = {
        subject,
        questionCount,
        includeWeakTopics: mode === 'adaptive',
        includeUnseen: true,
        includeMixed: mode === 'exam',
      }
      const quiz = await quizApi.generate(payload)
      set({
        quiz,
        currentQuestionIndex: 0,
        answers: new Map(),
        showFeedback: false,
        mode,
        isLoading: false,
        timer: { startedAt: Date.now() },
      })
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Failed to start quiz' })
      throw err
    }
  },

  // ── selectAnswer ─────────────────────────────────────────
  // Record selection; does NOT submit yet
  selectAnswer: (questionId: string, selectedIndex: number) => {
    const { quiz, answers, timer } = get()
    if (!quiz) return
    const question = quiz.questions.find(q => q.id === questionId)
    if (!question) return

    const timeTaken = timer ? Math.round((Date.now() - timer.startedAt) / 1000) : 0
    const answerText = question.options[selectedIndex] ?? String(selectedIndex)

    const newAnswers = new Map(answers)
    newAnswers.set(questionId, { selectedIndex, answerText, timeTaken })
    set({ answers: newAnswers })
  },

  // ── confirmAnswer ────────────────────────────────────────
  // Show explanation (adaptive) + reset question timer
  confirmAnswer: () => {
    set({ showFeedback: true, timer: null })
  },

  // ── nextQuestion ─────────────────────────────────────────
  nextQuestion: () => {
    const { currentQuestionIndex, quiz } = get()
    if (!quiz) return
    if (currentQuestionIndex < quiz.questions.length - 1) {
      set({
        currentQuestionIndex: currentQuestionIndex + 1,
        showFeedback: false,
        timer: { startedAt: Date.now() },
      })
    }
  },

  // ── previousQuestion ─────────────────────────────────────
  previousQuestion: () => {
    const { currentQuestionIndex } = get()
    if (currentQuestionIndex > 0) {
      set({
        currentQuestionIndex: currentQuestionIndex - 1,
        showFeedback: false,
      })
    }
  },

  // ── goToQuestion ─────────────────────────────────────────
  goToQuestion: (index: number) => {
    const { quiz } = get()
    if (!quiz) return
    if (index >= 0 && index < quiz.questions.length) {
      set({ currentQuestionIndex: index, showFeedback: false })
    }
  },

  // ── finishQuiz ───────────────────────────────────────────
  // Build payload for backend and submit all answers at once
  finishQuiz: async () => {
    const { quiz, answers } = get()
    if (!quiz) return
    set({ isSubmitting: true, error: null })
    try {
      // Build answer payload — fill in any unanswered questions with empty string
      const payload: QuizAnswerPayload[] = quiz.questions.map(q => {
        const answer = answers.get(q.id)
        return {
          questionId: q.id,
          userAnswer: answer?.answerText ?? '',
          timeTaken: answer?.timeTaken ?? 0,
        }
      })
      const result = await quizApi.submit(quiz.id, payload)
      set({ result, isSubmitting: false })
    } catch (err) {
      set({ isSubmitting: false, error: err instanceof Error ? err.message : 'Failed to submit quiz' })
      throw err
    }
  },

  // ── resetQuiz ────────────────────────────────────────────
  resetQuiz: () => set({
    quiz: null,
    currentQuestionIndex: 0,
    answers: new Map(),
    timer: null,
    showFeedback: false,
    result: null,
    error: null,
  }),

  setMode: (mode: QuizMode) => set({ mode }),
  clearError: () => set({ error: null }),
}))
