import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, ProgressDots, Card } from '../../components';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../../theme';
import { useAppStore } from '../../stores';
import { api } from '../../services/api';

interface School {
  id: string;
  name: string;
  emisNumber: string;
  town: string;
  district: string;
}

interface SchoolScreenProps {
  navigation: any;
}

export const SchoolScreen: React.FC<SchoolScreenProps> = ({ navigation }) => {
  const { selectedRegion, setSelectedRegion, selectedGrade, setSelectedGrade } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [schools, setSchools] = useState<School[]>([]);
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [areaCode, setAreaCode] = useState('');

  const currentStep = 2;
  const totalSteps = 6;

  useEffect(() => {
    if (searchQuery.length >= 2) {
      searchSchools();
    }
  }, [searchQuery]);

  const searchSchools = async () => {
    setIsSearching(true);
    try {
      const results = await api.searchSchools(searchQuery);
      setSchools(results);
    } catch (error) {
      console.log('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleContinue = () => {
    if (selectedSchool || areaCode) {
      navigation.navigate('Subjects');
    }
  };

  const skipSchool = () => {
    navigation.navigate('Subjects');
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
          <Text style={styles.title}>Your School & Area</Text>
          <Text style={styles.subtitle}>
            Help us provide relevant school performance data and statistics (optional)
          </Text>

          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search for your school..."
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {isSearching && (
              <ActivityIndicator color={colors.primary} style={styles.searchLoader} />
            )}
          </View>

          {schools.length > 0 && (
            <ScrollView style={styles.resultsList} showsVerticalScrollIndicator={false}>
              {schools.map((school) => (
                <TouchableOpacity
                  key={school.id}
                  style={[
                    styles.schoolCard,
                    selectedSchool?.id === school.id && styles.schoolCardSelected,
                  ]}
                  onPress={() => {
                    setSelectedSchool(school);
                    setSearchQuery(school.name);
                    setSchools([]);
                  }}
                >
                  <View style={styles.schoolInfo}>
                    <Text style={styles.schoolName}>{school.name}</Text>
                    <Text style={styles.schoolMeta}>
                      {school.town} • EMIS: {school.emisNumber}
                    </Text>
                  </View>
                  {selectedSchool?.id === school.id && (
                    <View style={styles.checkmark}>
                      <Text style={styles.checkmarkText}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {selectedSchool && (
            <Card variant="outlined" style={styles.selectedCard}>
              <Text style={styles.selectedTitle}>📍 Selected School</Text>
              <Text style={styles.selectedSchoolName}>{selectedSchool.name}</Text>
              <Text style={styles.selectedMeta}>
                {selectedSchool.town} • {selectedSchool.district}
              </Text>
            </Card>
          )}

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          <Text style={styles.orLabel}>Enter your area details instead</Text>

          <View style={styles.areaInput}>
            <TextInput
              style={styles.input}
              placeholder="Area/Suburb you stay in"
              placeholderTextColor={colors.textMuted}
              value={areaCode}
              onChangeText={setAreaCode}
            />
          </View>

          <Card variant="outlined" style={styles.infoCard}>
            <Text style={styles.infoTitle}>📊 Why add this?</Text>
            <Text style={styles.infoText}>
              • Compare your school to others in your area{'\n'}
              • Get district-level performance insights{'\n'}
              • Help us improve local content{'\n'}
              • This is optional - you can skip!
            </Text>
          </Card>
        </View>

        <View style={styles.footer}>
          <Button
            title="Continue"
            onPress={handleContinue}
            gradient
            size="lg"
            disabled={!selectedSchool && !areaCode}
            style={styles.button}
          />
          <Button
            title="Skip - I don't want to add this"
            onPress={skipSchool}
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
  searchContainer: {
    position: 'relative',
    marginBottom: spacing.md,
  },
  searchInput: {
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    fontSize: fontSize.md,
    color: colors.text,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  searchLoader: {
    position: 'absolute',
    right: spacing.md,
    top: spacing.md,
  },
  resultsList: {
    maxHeight: 200,
    marginBottom: spacing.md,
  },
  schoolCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  schoolCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceLight,
  },
  schoolInfo: {
    flex: 1,
  },
  schoolName: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  },
  schoolMeta: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: colors.white,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },
  selectedCard: {
    marginBottom: spacing.md,
    backgroundColor: colors.surfaceLight,
  },
  selectedTitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  selectedSchoolName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.white,
  },
  selectedMeta: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    paddingHorizontal: spacing.md,
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  orLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  areaInput: {
    marginBottom: spacing.md,
  },
  input: {
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    fontSize: fontSize.md,
    color: colors.text,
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
