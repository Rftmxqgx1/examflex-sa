'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { EFButton, EFCard, EFCardHeader, EFProgressRing, EFNeonBadge } from '@/components/ui'
import { Brain, FileText, Clock, ChevronRight, CheckCircle, XCircle, ArrowRight, ArrowLeft } from 'lucide-react'

const mockSubjects = [
  { id: 'math', name: 'Mathematics', icon: '📐', questionCount: 450, difficulty: 'Hard' },
  { id: 'phys', name: 'Physical Sciences', icon: '⚡', questionCount: 380, difficulty: 'Hard' },
  { id: 'life', name: 'Life Sciences', icon: '🧬', questionCount: 320, difficulty: 'Medium' },
  { id: 'eng', name: 'English', icon: '📚', questionCount: 290, difficulty: 'Medium' },
  { id: 'acc', name: 'Accounting', icon: '📊', questionCount: 260, difficulty: 'Medium' },
  { id: 'geo', name: 'Geography', icon: '🌍', questionCount: 240, difficulty: 'Easy' },
]

const mockQuestion = {
  id: '1', subject: 'Mathematics', topic: 'Calculus', difficulty: 3,
  question: 'If f(x) = 2x² + 3x - 5, what is the value of f(2)?',
  options: ['A) 9', 'B) 11', 'C) 13', 'D) 15'],
  correctAnswer: 1,
  explanation: 'Substitute x = 2 into the function: f(2) = 2(2)² + 3(2) - 5 = 2(4) + 6 - 5 = 8 + 6 - 5 = 9'
}

type QuizMode = 'adaptive' | 'exam' | null

export default function QuizPage() {
  const [selectedMode, setSelectedMode] = useState<QuizMode>(null)
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [quizStarted, setQuizStarted] = useState(false)
  const totalQuestions = 10
  const progress = ((currentQuestion + 1) / totalQuestions) * 100

  const handleStartQuiz = (mode: QuizMode, subjectId: string) => {
    setSelectedMode(mode); setSelectedSubject(subjectId); setQuizStarted(true); setCurrentQuestion(0); setSelectedAnswer(null); setShowFeedback(false)
  }

  const handleNextQuestion = () => {
    if (currentQuestion < totalQuestions - 1) { setCurrentQuestion(currentQuestion + 1); setSelectedAnswer(null); setShowFeedback(false) }
  }

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) { setCurrentQuestion(currentQuestion - 1); setShowFeedback(false) }
  }

  const handleFinishQuiz = () => { setQuizStarted(false); setSelectedMode(null); setSelectedSubject(null) }

  if (!quizStarted) {
    return (
      <div className="min-h-screen bg-ef-background circuit-pattern">
        <Header title="Quiz" subtitle="Choose your subject and test your knowledge" />
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <EFCard padding="lg" hoverable glowOnHover onClick={() => handleStartQuiz('adaptive', 'math')}>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-ef-primary/10 flex items-center justify-center"><Brain className="w-8 h-8 text-ef-primary" /></div>
                <div>
                  <h3 className="text-h3 text-ef-white font-semibold">Adaptive Mode</h3>
                  <p className="text-small text-ef-text-secondary">Questions adjust to your skill level. Learn as you go.</p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4"><EFNeonBadge variant="success">AI-Powered</EFNeonBadge><EFNeonBadge variant="primary">Instant Feedback</EFNeonBadge></div>
            </EFCard>
            <EFCard padding="lg" hoverable glowOnHover onClick={() => handleStartQuiz('exam', 'math')}>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-ef-accent/10 flex items-center justify-center"><FileText className="w-8 h-8 text-ef-accent" /></div>
                <div>
                  <h3 className="text-h3 text-ef-white font-semibold">Exam Mode</h3>
                  <p className="text-small text-ef-text-secondary">Timed practice with full NSC exam conditions.</p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4"><EFNeonBadge variant="accent">Timed</EFNeonBadge><EFNeonBadge variant="warning">Real Conditions</EFNeonBadge></div>
            </EFCard>
          </div>
          <EFCard padding="lg">
            <EFCardHeader title="Select Subject" subtitle="Choose a subject to practice" />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {mockSubjects.map((subject) => (
                <button key={subject.id} className="p-4 rounded-xl bg-ef-surface-elevated border border-ef-border hover:border-ef-primary/50 transition-all text-left group">
                  <span className="text-3xl block mb-2">{subject.icon}</span>
                  <p className="text-small text-ef-white font-medium group-hover:text-ef-primary transition-colors">{subject.name}</p>
                  <p className="text-caption text-ef-text-secondary">{subject.questionCount} questions</p>
                </button>
              ))}
            </div>
          </EFCard>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-ef-background circuit-pattern">
      <Header title="Quiz" />
      <div className="p-6">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-h2 text-ef-white font-semibold">{mockQuestion.subject}</h2>
              <p className="text-small text-ef-text-secondary">{mockQuestion.topic}</p>
            </div>
            <div className="flex items-center gap-4">
              {selectedMode === 'exam' && (
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-ef-accent/10 border border-ef-accent/30">
                  <Clock className="w-4 h-4 text-ef-accent" />
                  <span className="text-small text-ef-accent font-medium">15:00</span>
                </div>
              )}
              <EFProgressRing value={progress} size="sm" variant="primary" showLabel={false} />
              <span className="text-small text-ef-text-secondary">{currentQuestion + 1} / {totalQuestions}</span>
            </div>
          </div>
          <EFCard padding="lg" className="mb-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-8 h-8 rounded-lg bg-ef-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-small font-semibold text-ef-primary">Q{currentQuestion + 1}</span>
              </div>
              <p className="text-body text-ef-white leading-relaxed">{mockQuestion.question}</p>
            </div>
            <div className="space-y-3">
              {mockQuestion.options.map((option, index) => {
                const isSelected = selectedAnswer === index
                const isCorrect = index === mockQuestion.correctAnswer
                let variant: 'default' | 'success' | 'error' = 'default'
                if (showFeedback) { if (isCorrect) variant = 'success'; else if (isSelected && !isCorrect) variant = 'error' }
                return (
                  <button key={index} onClick={() => !showFeedback && setSelectedAnswer(index)} disabled={showFeedback} className={`w-full p-4 rounded-lg border text-left font-medium transition-all ${variant === 'default' ? isSelected ? 'bg-ef-primary/10 border-ef-primary text-ef-white' : 'bg-ef-surface-elevated border-ef-border text-ef-white hover:border-ef-border-hover' : variant === 'success' ? 'bg-ef-success/10 border-ef-success text-ef-success' : 'bg-ef-error/10 border-ef-error text-ef-error'}`}>
                    <div className="flex items-center gap-3">
                      {showFeedback && (isCorrect ? <CheckCircle className="w-5 h-5" /> : isSelected ? <XCircle className="w-5 h-5" /> : <span className="w-5" />)}
                      {option}
                    </div>
                  </button>
                )
              })}
            </div>
            {showFeedback && (
              <div className="mt-6 p-4 rounded-lg bg-ef-surface-elevated border border-ef-border">
                <p className="text-small font-medium text-ef-primary mb-2">Explanation:</p>
                <p className="text-small text-ef-text-secondary">{mockQuestion.explanation}</p>
              </div>
            )}
          </EFCard>
          <div className="flex items-center justify-between">
            <EFButton variant="ghost" onClick={handlePreviousQuestion} disabled={currentQuestion === 0} leftIcon={<ArrowLeft className="w-4 h-4" />}>Previous</EFButton>
            <div className="flex gap-3">
              {!showFeedback ? (
                <EFButton variant="primary" onClick={() => setShowFeedback(true)} disabled={selectedAnswer === null}>Submit Answer</EFButton>
              ) : currentQuestion === totalQuestions - 1 ? (
                <EFButton variant="accent" onClick={handleFinishQuiz}>Finish Quiz</EFButton>
              ) : (
                <EFButton variant="primary" onClick={handleNextQuestion} rightIcon={<ArrowRight className="w-4 h-4" />}>Next Question</EFButton>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
