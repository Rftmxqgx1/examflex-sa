import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Card, Button } from '../../components';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../../theme';
import { useAuthStore, useAppStore } from '../../stores';

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { user } = useAuthStore();
  const { selectedSubjects, selectedGrade } = useAppStore();

  const quickActions = [
    { id: 'practice', title: 'Quick Practice', icon: '⚡', color: colors.primary },
    { id: 'papers', title: 'Past Papers', icon: '📄', color: colors.secondary },
    { id: 'schedule', title: 'Study Plan', icon: '📅', color: colors.accent },
    { id: 'progress', title: 'Progress', icon: '📊', color: '#8B5CF6' },
  ];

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
            <View>
              <Text style={styles.greeting}>Welcome back,</Text>
              <Text style={styles.userName}>{user?.name || 'Student'} 👋</Text>
            </View>
            <TouchableOpacity 
              style={styles.profileButton}
              onPress={() => navigation.navigate('Profile')}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {user?.name?.charAt(0) || 'S'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Stats Card */}
          <Card variant="elevated" style={styles.statsCard}>
            <LinearGradient
              colors={colors.gradient.primary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statsGradient}
            >
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>12</Text>
                  <Text style={styles.statLabel}>Day Streak 🔥</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>847</Text>
                  <Text style={styles.statLabel}>Questions</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>78%</Text>
                  <Text style={styles.statLabel}>Accuracy</Text>
                </View>
              </View>
            </LinearGradient>
          </Card>

          {/* Quick Actions */}
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={[styles.actionCard, { borderLeftColor: action.color }]}
                onPress={() => {
                  if (action.id === 'practice') navigation.navigate('Quiz');
                  else if (action.id === 'papers') navigation.navigate('Papers');
                  else if (action.id === 'schedule') navigation.navigate('Schedule');
                  else if (action.id === 'progress') navigation.navigate('Profile');
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.actionIcon}>{action.icon}</Text>
                <Text style={styles.actionTitle}>{action.title}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Selected Subjects */}
          <Text style={styles.sectionTitle}>Your Subjects</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.subjectsScroll}
          >
            {selectedSubjects.slice(0, 4).map((subject) => (
              <View key={subject.id} style={styles.subjectChip}>
                <Text style={styles.subjectChipText}>{subject.name}</Text>
              </View>
            ))}
            {selectedSubjects.length > 4 && (
              <View style={styles.subjectChip}>
                <Text style={styles.subjectChipText}>+{selectedSubjects.length - 4} more</Text>
              </View>
            )}
          </ScrollView>

          {/* Today's Study */}
          <Text style={styles.sectionTitle}>Today's Study</Text>
          <Card variant="outlined" style={styles.todayCard}>
            <View style={styles.todayHeader}>
              <Text style={styles.todayIcon}>📚</Text>
              <View style={styles.todayInfo}>
                <Text style={styles.todayTitle}>Mathematics Practice</Text>
                <Text style={styles.todaySubtitle}>20 questions • 15 min</Text>
              </View>
            </View>
            <Button
              title="Start Now"
              onPress={() => navigation.navigate('Quiz')}
              gradient
              size="sm"
            />
          </Card>

          {/* Recent Activity */}
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <Card variant="outlined" style={styles.activityCard}>
            <View style={styles.activityRow}>
              <Text style={styles.activityIcon}>✅</Text>
              <View style={styles.activityInfo}>
                <Text style={styles.activityTitle}>Completed Life Sciences Quiz</Text>
                <Text style={styles.activityTime}>2 hours ago • 85%</Text>
              </View>
            </View>
            <View style={styles.activityDivider} />
            <View style={styles.activityRow}>
              <Text style={styles.activityIcon}>📄</Text>
              <View style={styles.activityInfo}>
                <Text style={styles.activityTitle}>Started Physical Sciences Paper</Text>
                <Text style={styles.activityTime}>Yesterday • In Progress</Text>
              </View>
            </View>
          </Card>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  greeting: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  userName: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    color: colors.white,
  },
  profileButton: {
    padding: spacing.xs,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.white,
  },
  statsCard: {
    marginBottom: spacing.lg,
    padding: 0,
    overflow: 'hidden',
  },
  statsGradient: {
    padding: spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    color: colors.white,
  },
  statLabel: {
    fontSize: fontSize.sm,
    color: colors.white,
    opacity: 0.9,
    marginTop: spacing.xs,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.white,
    marginBottom: spacing.md,
    marginTop: spacing.md,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  actionCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderLeftWidth: 4,
  },
  actionIcon: {
    fontSize: 28,
    marginBottom: spacing.sm,
  },
  actionTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  },
  subjectsScroll: {
    marginBottom: spacing.md,
  },
  subjectChip: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
  },
  subjectChipText: {
    fontSize: fontSize.sm,
    color: colors.text,
    fontWeight: fontWeight.medium,
  },
  todayCard: {
    marginBottom: spacing.md,
  },
  todayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  todayIcon: {
    fontSize: 32,
    marginRight: spacing.md,
  },
  todayInfo: {
    flex: 1,
  },
  todayTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  },
  todaySubtitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  activityCard: {},
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  activityIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    fontSize: fontSize.md,
    color: colors.text,
    fontWeight: fontWeight.medium,
  },
  activityTime: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  activityDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.xs,
  },
});
