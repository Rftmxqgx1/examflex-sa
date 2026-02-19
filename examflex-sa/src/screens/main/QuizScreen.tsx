import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Card, Button, Input } from '../../components';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../../theme';
import { useAppStore } from '../../stores';

const MOCK_QUESTIONS = [
  {
    id: '1',
    content: 'What is the derivative of f(x) = x² + 2x?',
    options: ['2x + 2', 'x + 2', '2x', 'x² + 2'],
    type: 'multiple_choice',
    selected: null,
  },
  {
    id: '2',
    content: 'Calculate: √144 + ²√8',
    type: 'keypad',
    answer: '16',
    selected: null,
  },
  {
    id: '3',
    content: 'Which planet is known as the Red Planet?',
    options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
    type: 'multiple_choice',
    selected: null,
  },
];

interface QuizScreenProps {
  navigation: any;
  route: any;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({ navigation, route }) => {
  const { selectedSubjects, gradingMode, setGradingMode } = useAppStore();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [keypadValue, setKeypadValue] = useState('');

  const questions = MOCK_QUESTIONS;
  const question = questions[currentQuestion];

  const handleSelectAnswer = (answer: string) => {
    setAnswers({ ...answers, [question.id]: answer });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setKeypadValue('');
    } else {
      setShowResults(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const keypadNumbers = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'];

  if (showResults) {
    return (
      <LinearGradient colors={colors.gradient.dark} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.resultsContainer}>
            <Text style={styles.resultsEmoji}>🎉</Text>
            <Text style={styles.resultsTitle}>Quiz Complete!</Text>
            <Text style={styles.resultsScore}>3/3 Correct</Text>
            <Text style={styles.resultsPercent}>100%</Text>
            
            <Card variant="outlined" style={styles.resultsCard}>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Correct Answers</Text>
                <Text style={[styles.resultValue, { color: colors.secondary }]}>3</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Wrong Answers</Text>
                <Text style={[styles.resultValue, { color: colors.error }]}>0</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Time Taken</Text>
                <Text style={styles.resultValue}>4:32</Text>
              </View>
            </Card>

            <Button
              title="Back to Home"
              onPress={() => navigation.navigate('Home')}
              gradient
              size="lg"
              style={styles.resultsButton}
            />
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={colors.gradient.dark} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${((currentQuestion + 1) / questions.length) * 100}%` }
                ]} 
              />
            </View>
            <Text style={styles.progressText}>
              {currentQuestion + 1} / {questions.length}
            </Text>
          </View>
          <TouchableOpacity onPress={() => setGradingMode(gradingMode === 'strict' ? 'medium' : 'strict')}>
            <Text style={styles.gradingButton}>{gradingMode === 'strict' ? '🔒' : '📝'}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Question */}
          <View style={styles.questionContainer}>
            <Text style={styles.questionNumber}>Question {currentQuestion + 1}</Text>
            <Text style={styles.questionText}>{question.content}</Text>
          </View>

          {/* Options or Keypad */}
          {question.type === 'multiple_choice' ? (
            <View style={styles.optionsContainer}>
              {question.options?.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.optionCard,
                    answers[question.id] === option && styles.optionCardSelected,
                  ]}
                  onPress={() => handleSelectAnswer(option)}
                >
                  <View style={[
                    styles.optionIndicator,
                    answers[question.id] === option && styles.optionIndicatorSelected,
                  ]}>
                    {answers[question.id] === option && (
                      <Text style={styles.optionCheck}>✓</Text>
                    )}
                  </View>
                  <Text style={[
                    styles.optionText,
                    answers[question.id] === option && styles.optionTextSelected,
                  ]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.keypadContainer}>
              <View style={styles.keypadDisplay}>
                <Text style={styles.keypadValue}>{keypadValue || 'Enter your answer'}</Text>
              </View>
              <View style={styles.keypadGrid}>
                {keypadNumbers.map((key) => (
                  <TouchableOpacity
                    key={key}
                    style={styles.keypadButton}
                    onPress={() => {
                      if (key === '⌫') {
                        setKeypadValue(keypadValue.slice(0, -1));
                      } else {
                        setKeypadValue(keypadValue + key);
                      }
                    }}
                  >
                    <Text style={styles.keypadButtonText}>{key}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Button
                title="Submit Answer"
                onPress={() => handleSelectAnswer(keypadValue)}
                gradient
                disabled={!keypadValue}
                style={styles.submitButton}
              />
            </View>
          )}
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <Button
            title="Previous"
            onPress={handlePrevious}
            variant="outline"
            disabled={currentQuestion === 0}
            style={styles.navButton}
          />
          <Button
            title={currentQuestion === questions.length - 1 ? 'Finish' : 'Next'}
            onPress={handleNext}
            gradient
            disabled={!answers[question.id] && question.type === 'multiple_choice'}
            style={styles.navButton}
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  closeButton: {
    fontSize: fontSize.xl,
    color: colors.textSecondary,
  },
  progressContainer: {
    flex: 1,
    marginHorizontal: spacing.lg,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.surfaceLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  gradingButton: {
    fontSize: fontSize.xl,
  },
  content: { flex: 1, paddingHorizontal: spacing.lg },
  questionContainer: { marginTop: spacing.lg },
  questionNumber: {
    fontSize: fontSize.sm,
    color: colors.primary,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.sm,
  },
  questionText: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.medium,
    color: colors.white,
    lineHeight: 32,
  },
  optionsContainer: { marginTop: spacing.xl },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceLight,
  },
  optionIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIndicatorSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionCheck: {
    color: colors.white,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },
  optionText: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.text,
  },
  optionTextSelected: {
    color: colors.white,
    fontWeight: fontWeight.semibold,
  },
  keypadContainer: { marginTop: spacing.xl },
  keypadDisplay: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  keypadValue: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    color: colors.white,
  },
  keypadGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  keypadButton: {
    width: 70,
    height: 50,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keypadButtonText: {
    fontSize: fontSize.xl,
    color: colors.white,
    fontWeight: fontWeight.medium,
  },
  submitButton: { marginTop: spacing.md },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  navButton: { flex: 1 },
  resultsContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  resultsEmoji: { fontSize: 64, marginBottom: spacing.lg },
  resultsTitle: {
    fontSize: fontSize.xxxl,
    fontWeight: fontWeight.bold,
    color: colors.white,
    marginBottom: spacing.sm,
  },
  resultsScore: {
    fontSize: fontSize.xl,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  resultsPercent: {
    fontSize: 64,
    fontWeight: fontWeight.bold,
    color: colors.secondary,
    marginBottom: spacing.xl,
  },
  resultsCard: { width: '100%', marginBottom: spacing.lg },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  resultLabel: { fontSize: fontSize.md, color: colors.textSecondary },
  resultValue: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.text },
  resultsButton: { width: '100%' },
});
