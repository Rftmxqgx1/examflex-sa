'use client'

import React, { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Header } from '@/components/layout/Header'
import { EFButton, EFCard, EFCardHeader, EFProgressRing, EFNeonBadge } from '@/components/ui'
import { useQuizStore } from '@/store/quizStore'
import { subjectsApi } from '@/lib/api'
import {
  Brain, FileText, Clock, CheckCircle, XCircle,
  ArrowRight, ArrowLeft, Loader2, AlertCircle, RotateCcw
} from 'lucide-react'

// ─── Subject Picker ───────────────────────────────────────────────────────────
function SubjectPicker() {
  const { mode, startQuiz, isLoading, error, clearError, setMode } = useQuizStore()

  const { data: subjects, isLoading: loadingSubjects } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => subjectsApi.list(),
    staleTime: 1000 * 60 * 5,
  })

  const handleStart = async (subjectName: string) => {
    clearError()
    await startQuiz(subjectName, mode, 10)
  }

  return (
    <div className="min-h-screen bg-ef-background circuit-pattern">
      <Header title="Quiz" subtitle="Choose your subject and test your knowledge" />
      <div className="p-6">
        {/* Mode selection */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <EFCard
            padding="lg"
            hoverable
            glowOnHover
            className={mode === 'adaptive' ? 'border-ef-primary' : ''}
            onClick={() => setMode('adaptive')}
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-ef-primary/10 flex items-center justify-center">
                <Brain className="w-8 h-8 text-ef-primary" />
              </div>
              <div>
                <h3 className="text-h3 text-ef-white font-semibold">Adaptive Mode</h3>
                <p className="text-small text-ef-text-secondary">
                  Questions adjust to your skill level. Instant feedback after each answer.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <EFNeonBadge variant="success">AI-Powered</EFNeonBadge>
              <EFNeonBadge variant="primary">Instant Feedback</EFNeonBadge>
            </div>
          </EFCard>

          <EFCard
            padding="lg"
            hoverable
            glowOnHover
            className={mode === 'exam' ? 'border-ef-accent' : ''}
            onClick={() => setMode('exam')}
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-ef-accent/10 flex items-center justify-center">
                <FileText className="w-8 h-8 text-ef-accent" />
              </div>
              <div>
                <h3 className="text-h3 text-ef-white font-semibold">Exam Mode</h3>
                <p className="text-small text-ef-text-secondary">
                  Timed practice under real NSC exam conditions. Results shown at end.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <EFNeonBadge variant="accent">Timed</EFNeonBadge>
              <EFNeonBadge variant="warning">Real Conditions</EFNeonBadge>
            </div>
          </EFCard>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-ef-error/10 border border-ef-error/30 flex items-center gap-3 text-ef-error">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-small">{error}</p>
          </div>
        )}

        {/* Subject picker */}
        <EFCard padding="lg">
          <EFCardHeader
            title="Select Subject"
            subtitle={`Mode: ${mode === 'adaptive' ? 'Adaptive (AI-Powered)' : 'Exam (Timed)'} — 10 questions`}
          />

          {loadingSubjects ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-ef-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
              {(subjects ?? fallbackSubjects).map((subject) => {
                const name = subject.name
                return (
                  <button
                    key={subject.id ?? name}
                    disabled={isLoading}
                    onClick={() => handleStart(name)}
                    className="p-4 rounded-xl bg-ef-surface-elevated border border-ef-border
                               hover:border-ef-primary/50 hover:shadow-glow-cyan transition-all
                               text-left group disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <Loader2 className="w-6 h-6 animate-spin text-ef-primary mb-2" />
                    ) : (
                      <span className="text-3xl block mb-2">{subjectIcon(name)}</span>
                    )}
                    <p className="text-small text-ef-white font-medium group-hover:text-ef-primary transition-colors">
                      {name}
                    </p>
                    {subject.topicCount && (
                      <p className="text-caption text-ef-text-secondary">{subject.topicCount} topics</p>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </EFCard>
      </div>
    </div>
  )
}

// ─── Quiz Engine ──────────────────────────────────────────────────────────────
function QuizEngine() {
  const {
    quiz,
    currentQuestionIndex,
    answers,
    showFeedback,
    mode,
    isSubmitting,
    result,
    selectAnswer,
    confirmAnswer,
    nextQuestion,
    previousQuestion,
    finishQuiz,
    resetQuiz,
  } = useQuizStore()

  if (!quiz) return null

  const questions = quiz.questions
  const question = questions[currentQuestionIndex]
  const totalQ = questions.length
  const progress = ((currentQuestionIndex + 1) / totalQ) * 100
  const currentAnswer = answers.get(question.id)
  const isLast = currentQuestionIndex === totalQ - 1

  // ── Result screen ─────────────────────────────────────────
  if (result) {
    const pct = Math.round(result.accuracy ?? (result.score / result.totalQuestions) * 100)
    return (
      <div className="min-h-screen bg-ef-background circuit-pattern">
        <Header title="Quiz Complete" />
        <div className="p-6 max-w-2xl mx-auto">
          <EFCard padding="lg" className="text-center">
            <div className="mb-6">
              <div className="flex justify-center mb-4">
                <EFProgressRing value={pct} size="lg" variant={pct >= 70 ? 'primary' : 'warning'} label="Score" />
              </div>
              <h2 className="text-h1 text-ef-white font-bold">
                {result.score} / {result.totalQuestions}
              </h2>
              <p className="text-body text-ef-text-secondary mt-2">
                {pct >= 80 ? '🏆 Excellent work!' : pct >= 60 ? '⭐ Good effort!' : '📚 Keep practising!'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="p-4 rounded-lg bg-ef-surface-elevated">
                <p className="text-h2 text-ef-primary font-bold">{pct}%</p>
                <p className="text-small text-ef-text-secondary">Accuracy</p>
              </div>
              <div className="p-4 rounded-lg bg-ef-surface-elevated">
                <p className="text-h2 text-ef-accent font-bold">{result.totalQuestions}</p>
                <p className="text-small text-ef-text-secondary">Questions</p>
              </div>
            </div>

            {result.breakdown && result.breakdown.length > 0 && (
              <div className="text-left mb-6">
                <h3 className="text-h3 text-ef-white font-semibold mb-4">Topic Breakdown</h3>
                <div className="space-y-3">
                  {result.breakdown.map((t) => (
                    <div key={t.topic} className="space-y-1">
                      <div className="flex justify-between text-small">
                        <span className="text-ef-white">{t.topic}</span>
                        <span className="text-ef-text-secondary">{t.correct}/{t.total}</span>
                      </div>
                      <div className="h-2 bg-ef-surface-elevated rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.round((t.correct / t.total) * 100)}%`,
                            background: t.mastery >= 70
                              ? 'linear-gradient(90deg,#00E676,#00C853)'
                              : 'linear-gradient(90deg,#FF9100,#FF6D00)',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <EFButton variant="primary" className="flex-1" onClick={resetQuiz}>
                <RotateCcw className="w-4 h-4 mr-2" />
                New Quiz
              </EFButton>
            </div>
          </EFCard>
        </div>
      </div>
    )
  }

  // ── Active quiz ───────────────────────────────────────────
  return (
    <div className="min-h-screen bg-ef-background circuit-pattern">
      <Header title={quiz.subject ?? 'Quiz'} />
      <div className="p-6">
        <div className="max-w-3xl mx-auto">

          {/* Progress header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-h2 text-ef-white font-semibold">{quiz.subject}</h2>
              {question.topic && (
                <p className="text-small text-ef-text-secondary">{question.topic}</p>
              )}
            </div>
            <div className="flex items-center gap-4">
              {mode === 'exam' && (
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-ef-accent/10 border border-ef-accent/30">
                  <Clock className="w-4 h-4 text-ef-accent" />
                  <ExamTimer totalMinutes={totalQ * 2} onExpire={finishQuiz} />
                </div>
              )}
              <EFProgressRing value={progress} size="sm" variant="primary" showLabel={false} />
              <span className="text-small text-ef-text-secondary">
                {currentQuestionIndex + 1} / {totalQ}
              </span>
            </div>
          </div>

          {/* Question dot nav */}
          <div className="flex flex-wrap gap-2 mb-4">
            {questions.map((_, i) => {
              const answered = answers.has(questions[i].id)
              const active = i === currentQuestionIndex
              return (
                <button
                  key={i}
                  onClick={() => useQuizStore.getState().goToQuestion(i)}
                  className={`w-8 h-8 rounded-full text-caption font-semibold transition-all ${
                    active
                      ? 'bg-ef-primary text-ef-background'
                      : answered
                      ? 'bg-ef-primary/20 text-ef-primary border border-ef-primary/40'
                      : 'bg-ef-surface-elevated text-ef-text-secondary border border-ef-border'
                  }`}
                >
                  {i + 1}
                </button>
              )
            })}
          </div>

          {/* Question card */}
          <EFCard padding="lg" className="mb-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-8 h-8 rounded-lg bg-ef-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-small font-semibold text-ef-primary">Q{currentQuestionIndex + 1}</span>
              </div>
              <p className="text-body text-ef-white leading-relaxed">{question.question}</p>
            </div>

            {/* Options */}
            <div className="space-y-3">
              {question.options.map((option, idx) => {
                const isSelected = currentAnswer?.selectedIndex === idx
                const isCorrect = idx === question.correctAnswer

                let cls = 'bg-ef-surface-elevated border-ef-border text-ef-white hover:border-ef-border-hover'
                if (showFeedback) {
                  if (isCorrect) cls = 'bg-ef-success/10 border-ef-success text-ef-success'
                  else if (isSelected && !isCorrect) cls = 'bg-ef-error/10 border-ef-error text-ef-error'
                } else if (isSelected) {
                  cls = 'bg-ef-primary/10 border-ef-primary text-ef-white'
                }

                return (
                  <button
                    key={idx}
                    disabled={showFeedback && mode === 'adaptive'}
                    onClick={() => selectAnswer(question.id, idx)}
                    className={`w-full p-4 rounded-lg border text-left font-medium transition-all ${cls}`}
                  >
                    <div className="flex items-center gap-3">
                      {showFeedback && isCorrect && <CheckCircle className="w-5 h-5 flex-shrink-0" />}
                      {showFeedback && isSelected && !isCorrect && <XCircle className="w-5 h-5 flex-shrink-0" />}
                      {option}
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Explanation (adaptive) */}
            {showFeedback && question.explanation && (
              <div className="mt-6 p-4 rounded-lg bg-ef-surface-elevated border border-ef-border">
                <p className="text-small font-medium text-ef-primary mb-1">Explanation</p>
                <p className="text-small text-ef-text-secondary">{question.explanation}</p>
              </div>
            )}
          </EFCard>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <EFButton
              variant="ghost"
              onClick={previousQuestion}
              disabled={currentQuestionIndex === 0}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              Previous
            </EFButton>

            <div className="flex gap-3">
              {!showFeedback && mode === 'adaptive' && (
                <EFButton
                  variant="primary"
                  disabled={!currentAnswer}
                  onClick={confirmAnswer}
                >
                  Submit Answer
                </EFButton>
              )}

              {(showFeedback || mode === 'exam') && !isLast && (
                <EFButton
                  variant="primary"
                  onClick={nextQuestion}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Next
                </EFButton>
              )}

              {(showFeedback || mode === 'exam') && isLast && (
                <EFButton
                  variant="accent"
                  isLoading={isSubmitting}
                  onClick={finishQuiz}
                >
                  {isSubmitting ? 'Submitting…' : 'Finish Quiz'}
                </EFButton>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Exam countdown timer ─────────────────────────────────────────────────────
function ExamTimer({ totalMinutes, onExpire }: { totalMinutes: number; onExpire: () => void }) {
  const [secs, setSecs] = React.useState(totalMinutes * 60)
  useEffect(() => {
    const id = setInterval(() => {
      setSecs(s => {
        if (s <= 1) { clearInterval(id); onExpire(); return 0 }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [onExpire])
  const m = Math.floor(secs / 60).toString().padStart(2, '0')
  const s = (secs % 60).toString().padStart(2, '0')
  return <span className="text-small text-ef-accent font-medium">{m}:{s}</span>
}

// ─── Fallback subjects (shown while API loads) ────────────────────────────────
const fallbackSubjects = [
  { id: 'math', name: 'Mathematics', topicCount: 35 },
  { id: 'phys', name: 'Physical Sciences', topicCount: 28 },
  { id: 'life', name: 'Life Sciences', topicCount: 24 },
  { id: 'eng',  name: 'English Home Language', topicCount: 18 },
  { id: 'acc',  name: 'Accounting', topicCount: 20 },
  { id: 'geo',  name: 'Geography', topicCount: 22 },
  { id: 'hist', name: 'History', topicCount: 20 },
  { id: 'biz',  name: 'Business Studies', topicCount: 18 },
]

function subjectIcon(name: string): string {
  const icons: Record<string, string> = {
    Mathematics: '📐', 'Physical Sciences': '⚡', 'Life Sciences': '🧬',
    'English Home Language': '📚', English: '📚', Accounting: '📊',
    Geography: '🌍', History: '📜', 'Business Studies': '💼',
    Economics: '📈', 'Computer Applications Technology': '💻',
    'Information Technology': '🖥️',
  }
  return icons[name] ?? '📖'
}

// ─── Page root ────────────────────────────────────────────────────────────────
export default function QuizPage() {
  const { quiz } = useQuizStore()
  return quiz ? <QuizEngine /> : <SubjectPicker />
}
