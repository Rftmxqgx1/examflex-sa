import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, ProgressDots, Card } from '../../components';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../../theme';
import { useAppStore } from '../../stores';

const GRADES = [10, 11, 12];

interface GradeScreenProps {
  navigation: any;
}

export const GradeScreen: React.FC<GradeScreenProps> = ({ navigation }) => {
  const { selectedGrade, setSelectedGrade } = useAppStore();
  const currentStep = 3;
  const totalSteps = 5;

  const handleContinue = () => {
    if (selectedGrade) {
      navigation.navigate('Tier');
    }
  };

  return (
    <LinearGradient
      colors={colors.gradient.dark}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <ProgressDots total={totalSteps} current={currentStep} />
          <Text style={styles.stepText}>Step {currentStep} of {totalSteps}</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>Select Your Grade</Text>
          <Text style={styles.subtitle}>
            Which grade are you currently in?
          </Text>

          <View style={styles.gradesContainer}>
            {GRADES.map((grade) => (
              <TouchableOpacity
                key={grade}
                style={[
                  styles.gradeCard,
                  selectedGrade === grade && styles.gradeCardSelected,
                ]}
                onPress={() => setSelectedGrade(grade)}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.gradeNumber,
                  selectedGrade === grade && styles.gradeNumberSelected,
                ]}>
                  {grade}
                </Text>
                <Text style={styles.gradeLabel}>
                  {grade === 10 && 'Grade 10'}
                  {grade === 11 && 'Grade 11'}
                  {grade === 12 && 'Matric'}
                </Text>
                {selectedGrade === grade && (
                  <View style={styles.checkmark}>
                    <Text style={styles.checkmarkText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <Card variant="outlined" style={styles.infoCard}>
            <Text style={styles.infoTitle}>📚 About NSC Grades</Text>
            <Text style={styles.infoText}>
              • Grade 10: Start building your foundation{'\n'}
              • Grade 11: Mid-phase - critical year{'\n'}
              • Grade 12 (Matric): Final exams matter most!
            </Text>
          </Card>
        </View>

        <View style={styles.footer}>
          <Button
            title="Continue"
            onPress={handleContinue}
            gradient
            size="lg"
            disabled={!selectedGrade}
            style={styles.button}
          />
          <Button
            title="Back"
            onPress={() => navigation.goBack()}
            variant="ghost"
            size="md"
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    alignItems: 'center',
  },
  stepText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    color: colors.white,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  gradesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  gradeCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginHorizontal: spacing.xs,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  gradeCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceLight,
  },
  gradeNumber: {
    fontSize: 48,
    fontWeight: fontWeight.bold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  gradeNumberSelected: {
    color: colors.primary,
  },
  gradeLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  checkmark: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: colors.white,
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  infoCard: {
    marginTop: spacing.md,
  },
  infoTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  infoText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  button: {
    marginBottom: spacing.md,
  },
});
