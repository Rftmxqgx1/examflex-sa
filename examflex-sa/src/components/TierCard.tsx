import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, borderRadius, spacing, fontSize, fontWeight } from '../theme';
import type { SubscriptionTier } from '../types';

interface TierCardProps {
  tier: SubscriptionTier;
  name: string;
  price: string;
  features: string[];
  recommended?: boolean;
  selected: boolean;
  onPress: () => void;
}

const tierGradients: Record<SubscriptionTier, readonly [string, string]> = {
  starter: [colors.surfaceLight, colors.surface],
  pro: [colors.primary, colors.primaryDark],
  elite: [colors.accent, '#D97706'],
};

export const TierCard: React.FC<TierCardProps> = ({
  tier,
  name,
  price,
  features,
  recommended,
  selected,
  onPress,
}) => {
  const gradient = tierGradients[tier];

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.container, selected && styles.selected]}
    >
      {recommended && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>RECOMMENDED</Text>
        </View>
      )}
      {tier !== 'starter' ? (
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <View style={styles.header}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.price}>{price}</Text>
          </View>
          <View style={styles.features}>
            {features.map((feature, index) => (
              <View key={index} style={styles.featureRow}>
                <Text style={styles.checkIcon}>✓</Text>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>
      ) : (
        <View style={styles.gradient}>
          <View style={styles.header}>
            <Text style={[styles.name, styles.starterName]}>{name}</Text>
            <Text style={[styles.price, styles.starterPrice]}>{price}</Text>
          </View>
          <View style={styles.features}>
            {features.map((feature, index) => (
              <View key={index} style={styles.featureRow}>
                <Text style={[styles.checkIcon, styles.starterCheckIcon]}>✓</Text>
                <Text style={[styles.featureText, styles.starterFeatureText]}>{feature}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
      {selected && (
        <View style={styles.selectedIndicator}>
          <Text style={styles.selectedText}>Selected</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.xl,
    marginBottom: spacing.md,
    borderWidth: 3,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  selected: {
    borderColor: colors.primary,
  },
  gradient: {
    padding: spacing.lg,
  },
  header: {
    marginBottom: spacing.lg,
  },
  name: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.white,
    marginBottom: spacing.xs,
  },
  starterName: {
    color: colors.text,
  },
  price: {
    fontSize: fontSize.xxxl,
    fontWeight: fontWeight.bold,
    color: colors.white,
  },
  starterPrice: {
    color: colors.text,
  },
  features: {},
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  checkIcon: {
    color: colors.white,
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    marginRight: spacing.sm,
  },
  starterCheckIcon: {
    color: colors.primary,
  },
  featureText: {
    fontSize: fontSize.sm,
    color: colors.white,
    flex: 1,
  },
  starterFeatureText: {
    color: colors.textSecondary,
  },
  badge: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    zIndex: 1,
  },
  badgeText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    color: colors.white,
  },
  selectedIndicator: {
    position: 'absolute',
    bottom: spacing.md,
    right: spacing.md,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  selectedText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
});
