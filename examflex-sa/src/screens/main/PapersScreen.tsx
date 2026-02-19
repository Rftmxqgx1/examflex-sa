import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Card, Button, Input } from '../../components';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../../theme';
import { useAppStore } from '../../stores';

const YEARS = [2024, 2023, 2022, 2021, 2020];
const PERIODS = [
  { id: 'term1', name: 'Term 1', icon: '1️⃣' },
  { id: 'term2', name: 'Term 2', icon: '2️⃣' },
  { id: 'term3', name: 'Term 3', icon: '3️⃣' },
  { id: 'term4', name: 'Term 4', icon: '4️⃣' },
  { id: 'final', name: 'Final Exam', icon: '🎯' },
];

interface PapersScreenProps {
  navigation: any;
}

export const PapersScreen: React.FC<PapersScreenProps> = ({ navigation }) => {
  const { selectedSubjects, selectedGrade } = useAppStore();
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);

  const mockPapers = [
    {
      id: '1',
      subject: 'Mathematics',
      year: 2024,
      period: 'Final Exam',
      questions: 50,
      completed: true,
      score: 78,
    },
    {
      id: '2',
      subject: 'Physical Sciences',
      year: 2024,
      period: 'Term 3',
      questions: 40,
      completed: false,
      progress: 60,
    },
    {
      id: '3',
      subject: 'Life Sciences',
      year: 2023,
      period: 'Final Exam',
      questions: 45,
      completed: true,
      score: 85,
    },
  ];

  const handleStartPaper = (paperId: string) => {
    navigation.navigate('Quiz', { paperId });
  };

  return (
    <LinearGradient
      colors={colors.gradient.dark}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Past Papers</Text>
            <Text style={styles.subtitle}>Master your exams with real NSC papers</Text>
          </View>

          {/* Filters */}
          <View style={styles.filters}>
            <Text style={styles.filterLabel}>Subject</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.filterScroll}
            >
              {selectedSubjects.map((subject) => (
                <TouchableOpacity
                  key={subject.id}
                  style={[
                    styles.filterChip,
                    selectedSubject === subject.id && styles.filterChipSelected,
                  ]}
                  onPress={() => setSelectedSubject(
                    selectedSubject === subject.id ? null : subject.id
                  )}
                >
                  <Text style={[
                    styles.filterChipText,
                    selectedSubject === subject.id && styles.filterChipTextSelected,
                  ]}>
                    {subject.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.filterLabel}>Year</Text>
            <View style={styles.yearRow}>
              {YEARS.map((year) => (
                <TouchableOpacity
                  key={year}
                  style={[
                    styles.yearChip,
                    selectedYear === year && styles.yearChipSelected,
                  ]}
                  onPress={() => setSelectedYear(selectedYear === year ? null : year)}
                >
                  <Text style={[
                    styles.yearChipText,
                    selectedYear === year && styles.yearChipTextSelected,
                  ]}>
                    {year}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.filterLabel}>Period</Text>
            <View style={styles.periodRow}>
              {PERIODS.map((period) => (
                <TouchableOpacity
                  key={period.id}
                  style={[
                    styles.periodChip,
                    selectedPeriod === period.id && styles.periodChipSelected,
                  ]}
                  onPress={() => setSelectedPeriod(
                    selectedPeriod === period.id ? null : period.id
                  )}
                >
                  <Text style={styles.periodIcon}>{period.icon}</Text>
                  <Text style={[
                    styles.periodChipText,
                    selectedPeriod === period.id && styles.periodChipTextSelected,
                  ]}>
                    {period.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Papers List */}
          <Text style={styles.sectionTitle}>Available Papers</Text>
          {mockPapers.map((paper) => (
            <Card 
              key={paper.id} 
              variant="outlined" 
              style={styles.paperCard}
            >
              <View style={styles.paperHeader}>
                <View>
                  <Text style={styles.paperSubject}>{paper.subject}</Text>
                  <Text style={styles.paperMeta}>
                    {paper.year} • {paper.period} • {paper.questions} questions
                  </Text>
                </View>
                {paper.completed ? (
                  <View style={styles.scoreBadge}>
                    <Text style={styles.scoreText}>{paper.score}%</Text>
                  </View>
                ) : (
                  <View style={styles.progressBadge}>
                    <Text style={styles.progressText}>{paper.progress}%</Text>
                  </View>
                )}
              </View>
              
              {paper.completed ? (
                <View style={styles.paperFooter}>
                  <Text style={styles.completedText}>✅ Completed</Text>
                  <Button
                    title="Review"
                    onPress={() => handleStartPaper(paper.id)}
                    variant="outline"
                    size="sm"
                  />
                </View>
              ) : (
                <View style={styles.paperFooter}>
                  <Text style={styles.inProgressText}>📝 In Progress</Text>
                  <Button
                    title="Continue"
                    onPress={() => handleStartPaper(paper.id)}
                    gradient
                    size="sm"
                  />
                </View>
              )}
            </Card>
          ))}
        </ScrollView>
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
  scrollView: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  header: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    color: colors.white,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  filters: {
    marginBottom: spacing.lg,
  },
  filterLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  filterScroll: {
    marginBottom: spacing.sm,
  },
  filterChip: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: fontSize.sm,
    color: colors.text,
  },
  filterChipTextSelected: {
    color: colors.white,
    fontWeight: fontWeight.semibold,
  },
  yearRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  yearChip: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  yearChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  yearChipText: {
    fontSize: fontSize.sm,
    color: colors.text,
    fontWeight: fontWeight.medium,
  },
  yearChipTextSelected: {
    color: colors.white,
  },
  periodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  periodChip: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  periodChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  periodIcon: {
    fontSize: fontSize.sm,
    marginRight: spacing.xs,
  },
  periodChipText: {
    fontSize: fontSize.sm,
    color: colors.text,
  },
  periodChipTextSelected: {
    color: colors.white,
    fontWeight: fontWeight.semibold,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.white,
    marginBottom: spacing.md,
  },
  paperCard: {
    marginBottom: spacing.md,
  },
  paperHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  paperSubject: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  paperMeta: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  scoreBadge: {
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  scoreText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    color: colors.white,
  },
  progressBadge: {
    backgroundColor: colors.accent,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  progressText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    color: colors.white,
  },
  paperFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  completedText: {
    fontSize: fontSize.sm,
    color: colors.secondary,
    fontWeight: fontWeight.medium,
  },
  inProgressText: {
    fontSize: fontSize.sm,
    color: colors.accent,
    fontWeight: fontWeight.medium,
  },
});
