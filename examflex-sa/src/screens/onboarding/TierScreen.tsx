import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, ProgressDots, TierCard } from '../../components';
import { colors, spacing, fontSize, fontWeight } from '../../theme';
import { useAppStore, useAuthStore } from '../../stores';
import type { SubscriptionTier } from '../../types';

const TIERS = [
  {
    tier: 'starter' as SubscriptionTier,
    name: 'Starter',
    price: 'Free',
    features: [
      '20 questions per day',
      'Basic progress tracking',
      'Limited past papers',
      'Community support',
    ],
  },
  {
    tier: 'pro' as SubscriptionTier,
    name: 'Pro',
    price: 'R49/mo',
    recommended: true,
    features: [
      'Unlimited questions',
      'Full past paper access',
      'AI auto-marking',
      'Study reminders',
      'Priority support',
    ],
  },
  {
    tier: 'elite' as SubscriptionTier,
    name: 'Elite',
    price: 'R99/mo',
    features: [
      'Everything in Pro',
      'Parent dashboard',
      'Referral rewards',
      'Offline access',
      '1-on-1 tutoring chat',
    ],
  },
];

interface TierScreenProps {
  navigation: any;
}

export const TierScreen: React.FC<TierScreenProps> = ({ navigation }) => {
  const { selectedTier, setSelectedTier } = useAppStore();
  const { completeOnboarding } = useAuthStore();
  const currentStep = 4;
  const totalSteps = 5;

  const handleContinue = () => {
    completeOnboarding();
    navigation.navigate('Main');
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
          <Text style={styles.title}>Choose Your Plan</Text>
          <Text style={styles.subtitle}>
            Start free and upgrade anytime
          </Text>

          <ScrollView 
            style={styles.tiersList}
            showsVerticalScrollIndicator={false}
          >
            {TIERS.map((tierData) => (
              <TierCard
                key={tierData.tier}
                tier={tierData.tier}
                name={tierData.name}
                price={tierData.price}
                features={tierData.features}
                recommended={tierData.recommended}
                selected={selectedTier === tierData.tier}
                onPress={() => setSelectedTier(tierData.tier)}
              />
            ))}

            <View style={styles.referralInfo}>
              <Text style={styles.referralTitle}>🎁 Referral Bonus</Text>
              <Text style={styles.referralText}>
                Invite friends and get 3 months free! Max 10 referrals = 30 months free.
              </Text>
            </View>
          </ScrollView>
        </View>

        <View style={styles.footer}>
          <Button
            title={selectedTier === 'starter' ? 'Start Free' : 'Continue'}
            onPress={handleContinue}
            gradient
            size="lg"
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
  tiersList: {
    flex: 1,
  },
  referralInfo: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    marginTop: spacing.md,
    alignItems: 'center',
  },
  referralTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.accent,
    marginBottom: spacing.sm,
  },
  referralText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  button: {
    marginBottom: spacing.md,
  },
});
