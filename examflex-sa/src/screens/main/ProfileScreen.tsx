import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import { Card, Button } from '../../components';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../../theme';
import { useAuthStore, useAppStore } from '../../stores';

interface ProfileScreenProps {
  navigation: any;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { user, logout } = useAuthStore();
  const { selectedSubjects, selectedGrade, selectedRegion, selectedTier, gradingMode, setGradingMode } = useAppStore();

  const handleCopyReferralCode = async () => {
    if (user?.referralCode) {
      await Clipboard.setStringAsync(user.referralCode);
    }
  };

  const menuItems = [
    { id: 'subscription', title: 'Subscription', subtitle: selectedTier === 'starter' ? 'Free Plan' : `${selectedTier.charAt(0).toUpperCase() + selectedTier.slice(1)} Plan`, icon: '💳', onPress: () => {} },
    { id: 'grading', title: 'Grading Mode', subtitle: gradingMode.charAt(0).toUpperCase() + gradingMode.slice(1), icon: '📝', onPress: () => setGradingMode(gradingMode === 'strict' ? 'medium' : 'strict') },
    { id: 'notifications', title: 'Notifications', subtitle: 'Enabled', icon: '🔔', onPress: () => {} },
    { id: 'parent', title: 'Parent Dashboard', subtitle: 'Manage family subscriptions', icon: '👨‍👩‍👧', onPress: () => {} },
    { id: 'help', title: 'Help & Support', subtitle: 'FAQ, Contact Us', icon: '❓', onPress: () => {} },
    { id: 'about', title: 'About', subtitle: 'Version 1.0.0', icon: 'ℹ️', onPress: () => {} },
  ];

  return (
    <LinearGradient colors={colors.gradient.dark} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Profile</Text>
          </View>

          {/* User Info */}
          <Card variant="elevated" style={styles.profileCard}>
            <View style={styles.profileHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'S'}</Text>
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{user?.name || 'Student'}</Text>
                <Text style={styles.profileEmail}>{user?.email || 'student@email.com'}</Text>
                <View style={styles.tierBadge}>
                  <Text style={styles.tierText}>{selectedTier.toUpperCase()}</Text>
                </View>
              </View>
            </View>
          </Card>

          {/* User Details */}
          <Card variant="outlined" style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>📍 Province</Text>
              <Text style={styles.detailValue}>{selectedRegion || 'Not set'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>🎓 Grade</Text>
              <Text style={styles.detailValue}>{selectedGrade || 'Not set'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>📚 Subjects</Text>
              <Text style={styles.detailValue}>{selectedSubjects.length} selected</Text>
            </View>
          </Card>

          {/* Referral */}
          <Card variant="outlined" style={styles.referralCard}>
            <View style={styles.referralHeader}>
              <Text style={styles.referralTitle}>🎁 Invite Friends</Text>
              <Text style={styles.referralSubtitle}>Get 3 months free per referral!</Text>
            </View>
            <TouchableOpacity style={styles.referralCodeBox} onPress={handleCopyReferralCode}>
              <Text style={styles.referralCode}>{user?.referralCode || 'EXAM2024'}</Text>
              <Text style={styles.referralCopy}>Tap to copy</Text>
            </TouchableOpacity>
            <Text style={styles.referralStats}>
              {user?.referralCount || 0} successful referrals
            </Text>
          </Card>

          {/* Menu */}
          <View style={styles.menuSection}>
            {menuItems.map((item) => (
              <TouchableOpacity key={item.id} style={styles.menuItem} onPress={item.onPress}>
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <View style={styles.menuInfo}>
                  <Text style={styles.menuTitle}>{item.title}</Text>
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                </View>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Logout */}
          <Button
            title="Log Out"
            onPress={logout}
            variant="ghost"
            style={styles.logoutButton}
          />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scrollView: { flex: 1, paddingHorizontal: spacing.lg },
  header: { paddingTop: spacing.lg, paddingBottom: spacing.md },
  title: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, color: colors.white },
  profileCard: { marginBottom: spacing.md },
  profileHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  avatarText: { fontSize: 32, fontWeight: fontWeight.bold, color: colors.white },
  profileInfo: { flex: 1 },
  profileName: { fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.white, marginBottom: spacing.xs },
  profileEmail: { fontSize: fontSize.sm, color: colors.textSecondary, marginBottom: spacing.sm },
  tierBadge: { backgroundColor: colors.accent, paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: borderRadius.sm, alignSelf: 'flex-start' },
  tierText: { fontSize: fontSize.xs, fontWeight: fontWeight.bold, color: colors.white },
  detailsCard: { marginBottom: spacing.md },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm },
  detailLabel: { fontSize: fontSize.md, color: colors.textSecondary },
  detailValue: { fontSize: fontSize.md, color: colors.text, fontWeight: fontWeight.medium },
  referralCard: { marginBottom: spacing.md, backgroundColor: colors.surfaceLight },
  referralHeader: { marginBottom: spacing.md },
  referralTitle: { fontSize: fontSize.lg, fontWeight: fontWeight.semibold, color: colors.white, marginBottom: spacing.xs },
  referralSubtitle: { fontSize: fontSize.sm, color: colors.textSecondary },
  referralCodeBox: { backgroundColor: colors.background, padding: spacing.md, borderRadius: borderRadius.lg, alignItems: 'center', marginBottom: spacing.sm },
  referralCode: { fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.primary, letterSpacing: 2 },
  referralCopy: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing.xs },
  referralStats: { fontSize: fontSize.sm, color: colors.textSecondary, textAlign: 'center' },
  menuSection: { marginBottom: spacing.md },
  menuItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: spacing.md, borderRadius: borderRadius.lg, marginBottom: spacing.sm },
  menuIcon: { fontSize: 24, marginRight: spacing.md },
  menuInfo: { flex: 1 },
  menuTitle: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.text },
  menuSubtitle: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: 2 },
  menuArrow: { fontSize: fontSize.xl, color: colors.textMuted },
  logoutButton: { marginBottom: spacing.xl },
});
