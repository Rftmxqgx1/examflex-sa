import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, ProgressDots, SubjectCard } from '../../components';
import { colors, spacing, fontSize, fontWeight } from '../../theme';
import { useAppStore } from '../../stores';

const NSC_SUBJECTS = [
  { id: 'math', name: 'Mathematics', code: 'MAT' },
  { id: 'math_lit', name: 'Mathematical Literacy', code: 'MLT' },
  { id: 'phys_sci', name: 'Physical Sciences', code: 'PHY' },
  { id: 'life_sci', name: 'Life Sciences', code: 'LIF' },
  { id: 'accounting', name: 'Accounting', code: 'ACC' },
  { id: 'business', name: 'Business Studies', code: 'BUS' },
  { id: 'economics', name: 'Economics', code: 'ECO' },
  { id: 'geography', name: 'Geography', code: 'GEO' },
  { id: 'history', name: 'History', code: 'HIS' },
  { id: 'english', name: 'English', code: 'ENG' },
  { id: 'afrikaans', name: 'Afrikaans', code: 'AFR' },
  { id: 'isi_zulu', name: 'isiZulu', code: 'ZUL' },
  { id: 'isi_xhosa', name: 'isiXhosa', code: 'XHO' },
  { id: 'cat', name: 'Computer Applications Technology', code: 'CAT' },
  { id: 'it', name: 'Information Technology', code: 'INF' },
  { id: 'music', name: 'Music', code: 'MUS' },
  { id: 'visual_arts', name: 'Visual Arts', code: 'ART' },
  { id: 'drama', name: 'Drama', code: 'DRA' },
  { id: 'religion', name: 'Religion Studies', code: 'REL' },
  { id: 'tourism', name: 'Tourism', code: 'TUR' },
];

interface SubjectsScreenProps {
  navigation: any;
}

export const SubjectsScreen: React.FC<SubjectsScreenProps> = ({ navigation }) => {
  const { selectedSubjects, setSelectedSubjects } = useAppStore();
  const currentStep = 2;
  const totalSteps = 5;

  const toggleSubject = (subject: typeof NSC_SUBJECTS[0]) => {
    const exists = selectedSubjects.find((s) => s.id === subject.id);
    if (exists) {
      setSelectedSubjects(selectedSubjects.filter((s) => s.id !== subject.id));
    } else {
      setSelectedSubjects([...selectedSubjects, subject]);
    }
  };

  const handleContinue = () => {
    if (selectedSubjects.length > 0) {
      navigation.navigate('Grade');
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
          <Text style={styles.title}>Choose Your Subjects</Text>
          <Text style={styles.subtitle}>
            Select all the subjects you're taking for NSC exams ({selectedSubjects.length} selected)
          </Text>

          <ScrollView 
            style={styles.subjectsList}
            showsVerticalScrollIndicator={false}
          >
            {NSC_SUBJECTS.map((subject) => (
              <SubjectCard
                key={subject.id}
                name={subject.name}
                code={subject.code}
                selected={!!selectedSubjects.find((s) => s.id === subject.id)}
                onPress={() => toggleSubject(subject)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.footer}>
          <Button
            title="Continue"
            onPress={handleContinue}
            gradient
            size="lg"
            disabled={selectedSubjects.length === 0}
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
  subjectsList: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  button: {
    marginBottom: spacing.md,
  },
});
