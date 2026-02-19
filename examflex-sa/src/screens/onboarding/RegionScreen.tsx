import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, ProgressDots } from '../../components';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../../theme';
import { useAppStore } from '../../stores';

const SOUTH_AFRICAN_REGIONS = [
  { id: 'gauteng', name: 'Gauteng', icon: '🏙️' },
  { id: 'kzn', name: 'KwaZulu-Natal', icon: '🏖️' },
  { id: 'wc', name: 'Western Cape', icon: '🍷' },
  { id: 'ec', name: 'Eastern Cape', icon: '🌊' },
  { id: 'limpopo', name: 'Limpopo', icon: '🌿' },
  { id: 'mpumalanga', name: 'Mpumalanga', icon: '🦁' },
  { id: 'fs', name: 'Free State', icon: '🌾' },
  { id: 'nw', name: 'North West', icon: '💎' },
  { id: 'nc', name: 'Northern Cape', icon: '🏜️' },
];

interface RegionScreenProps {
  navigation: any;
}

export const RegionScreen: React.FC<RegionScreenProps> = ({ navigation }) => {
  const { selectedRegion, setSelectedRegion } = useAppStore();
  const currentStep = 1;
  const totalSteps = 6;

  const handleContinue = () => {
    if (selectedRegion) {
      navigation.navigate('School');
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
          <Text style={styles.title}>Select Your Province</Text>
          <Text style={styles.subtitle}>
            This helps us customize your exam papers to your region
          </Text>

          <ScrollView 
            style={styles.regionsList}
            showsVerticalScrollIndicator={false}
          >
            {SOUTH_AFRICAN_REGIONS.map((region) => (
              <TouchableOpacity
                key={region.id}
                style={[
                  styles.regionCard,
                  selectedRegion === region.id && styles.regionCardSelected,
                ]}
                onPress={() => setSelectedRegion(region.id)}
                activeOpacity={0.7}
              >
                <Text style={styles.regionIcon}>{region.icon}</Text>
                <Text style={[
                  styles.regionName,
                  selectedRegion === region.id && styles.regionNameSelected,
                ]}>
                  {region.name}
                </Text>
                {selectedRegion === region.id && (
                  <View style={styles.checkmark}>
                    <Text style={styles.checkmarkText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.footer}>
          <Button
            title="Continue"
            onPress={handleContinue}
            gradient
            size="lg"
            disabled={!selectedRegion}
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
  regionsList: {
    flex: 1,
  },
  regionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  regionCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceLight,
  },
  regionIcon: {
    fontSize: 32,
    marginRight: spacing.md,
  },
  regionName: {
    flex: 1,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.medium,
    color: colors.text,
  },
  regionNameSelected: {
    color: colors.white,
  },
  checkmark: {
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
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  button: {
    marginBottom: spacing.md,
  },
});
