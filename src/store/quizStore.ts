import { create } from 'zustand'
import { quizApi, QuizMode, QuizResult } from '@/lib/api'

interface QuizState {
  currentAttempt: { id: string; subjectId: string; mode: QuizMode; questions: { id: string; question: string; options: string[]; correctAnswer: number }[]; startedAt: Date } | null
  currentQuestionIndex: number
  answers: Map<string, number>
  isLoading: boolean
  isSubmitting: boolean
  result: QuizResult | null
  mode: QuizMode
  timeRemaining: number | null
  startQuiz: (subjectId: string, mode: QuizMode) => Promise<void>
  submitAnswer: (questionId: string, selectedAnswer: number) => Promise<void>
  nextQuestion: () => void
  previousQuestion: () => void
  goToQuestion: (index: number) => void
  finishQuiz: () => Promise<void>
  resetQuiz: () => void
  setMode: (mode: QuizMode) => void
}

export const useQuizStore = create<QuizState>((set, get) => ({
  currentAttempt: null, currentQuestionIndex: 0, answers: new Map(), isLoading: false, isSubmitting: false, result: null, mode: 'adaptive', timeRemaining: null,
  startQuiz: async (subjectId: string, mode: QuizMode) => {
    set({ isLoading: true })
    try {
      const attempt = await quizApi.startQuiz(subjectId, mode)
      set({ currentAttempt: attempt, currentQuestionIndex: 0, answers: new Map(), isLoading: false, mode, timeRemaining: mode === 'exam' ? attempt.questions.length * 60 * 2 : null })
    } catch (error) { set({ isLoading: false }); throw error }
  },
  submitAnswer: async (questionId: string, selectedAnswer: number) => {
    const { currentAttempt, answers, mode } = get()
    if (!currentAttempt) return
    set({ isSubmitting: true })
    const newAnswers = new Map(answers); newAnswers.set(questionId, selectedAnswer)
    set({ answers: newAnswers, isSubmitting: false })
    if (mode === 'adaptive') { try { await quizApi.submitAnswer(currentAttempt.id, { questionId, selectedAnswer }) } catch {} }
  },
  nextQuestion: () => { const { currentQuestionIndex, currentAttempt } = get(); if (!currentAttempt) return; if (currentQuestionIndex < currentAttempt.questions.length - 1) set({ currentQuestionIndex: currentQuestionIndex + 1 }) },
  previousQuestion: () => { const { currentQuestionIndex } = get(); if (currentQuestionIndex > 0) set({ currentQuestionIndex: currentQuestionIndex - 1 }) },
  goToQuestion: (index: number) => { const { currentAttempt } = get(); if (!currentAttempt) return; if (index >= 0 && index < currentAttempt.questions.length) set({ currentQuestionIndex: index }) },
  finishQuiz: async () => {
    const { currentAttempt } = get(); if (!currentAttempt) return
    set({ isLoading: true })
    try { const result = await quizApi.finishQuiz(currentAttempt.id); set({ result, isLoading: false }) } catch (error) { set({ isLoading: false }); throw error }
  },
  resetQuiz: () => set({ currentAttempt: null, currentQuestionIndex: 0, answers: new Map(), result: null, timeRemaining: null }),
  setMode: (mode: QuizMode) => set({ mode }),
}))
