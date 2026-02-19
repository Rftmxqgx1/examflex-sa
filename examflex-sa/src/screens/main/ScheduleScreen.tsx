import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Card, Button, Input } from '../../components';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../../theme';

const MOCK_SCHEDULE = [
  { id: '1', subject: 'Mathematics', time: '09:00 AM', duration: 30, completed: true },
  { id: '2', subject: 'Physical Sciences', time: '11:00 AM', duration: 45, completed: false },
  { id: '3', subject: 'Life Sciences', time: '02:00 PM', duration: 30, completed: false },
];

interface ScheduleScreenProps {
  navigation: any;
}

export const ScheduleScreen: React.FC<ScheduleScreenProps> = ({ navigation }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  const dates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return date;
  });

  const formatDate = (date: Date) => ({
    day: date.toLocaleDateString('en-US', { weekday: 'short' }),
    date: date.getDate(),
    month: date.toLocaleDateString('en-US', { month: 'short' }),
  });

  return (
    <LinearGradient colors={colors.gradient.dark} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Study Schedule</Text>
            <Text style={styles.subtitle}>Plan your revision effectively</Text>
          </View>

          {/* Date Selector */}
          <View style={styles.dateSelector}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {dates.map((date, index) => {
                const isToday = index === 0;
                const isSelected = date.toDateString() === selectedDate.toDateString();
                const dateInfo = formatDate(date);
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.dateCard,
                      isSelected && styles.dateCardSelected,
                      isToday && !isSelected && styles.dateCardToday,
                    ]}
                    onPress={() => setSelectedDate(date)}
                  >
                    <Text style={[styles.dateDay, isSelected && styles.dateTextSelected]}>
                      {isToday ? 'Today' : dateInfo.day}
                    </Text>
                    <Text style={[styles.dateNumber, isSelected && styles.dateTextSelected]}>
                      {dateInfo.date}
                    </Text>
                    <Text style={[styles.dateMonth, isSelected && styles.dateTextSelected]}>
                      {dateInfo.month}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Today's Tasks */}
          <Text style={styles.sectionTitle}>Today's Tasks</Text>
          {MOCK_SCHEDULE.map((task) => (
            <Card key={task.id} variant="outlined" style={styles.taskCard}>
              <View style={styles.taskRow}>
                <View style={[styles.taskIndicator, task.completed && styles.taskCompleted]} />
                <View style={styles.taskInfo}>
                  <Text style={[styles.taskSubject, task.completed && styles.taskTextCompleted]}>
                    {task.subject}
                  </Text>
                  <Text style={styles.taskTime}>
                    ⏰ {task.time} • {task.duration} min
                  </Text>
                </View>
                {task.completed ? (
                  <View style={styles.completedBadge}>
                    <Text style={styles.completedText}>✓</Text>
                  </View>
                ) : (
                  <Button title="Start" onPress={() => {}} gradient size="sm" />
                )}
              </View>
            </Card>
          ))}

          {/* Add New */}
          <Button
            title="+ Add Study Session"
            onPress={() => {}}
            variant="outline"
            style={styles.addButton}
          />

          {/* Stats */}
          <Text style={styles.sectionTitle}>Weekly Progress</Text>
          <Card variant="elevated" style={styles.statsCard}>
            <LinearGradient
              colors={colors.gradient.primary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.statsGradient}
            >
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>5/7</Text>
                  <Text style={styles.statLabel}>Days Studied</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>12h</Text>
                  <Text style={styles.statLabel}>Total Time</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>85%</Text>
                  <Text style={styles.statLabel}>Completion</Text>
                </View>
              </View>
            </LinearGradient>
          </Card>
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
  title: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, color: colors.white, marginBottom: spacing.xs },
  subtitle: { fontSize: fontSize.md, color: colors.textSecondary },
  dateSelector: { marginBottom: spacing.lg },
  dateCard: {
    width: 70,
    height: 90,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dateCardSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  dateCardToday: { borderColor: colors.primary },
  dateDay: { fontSize: fontSize.xs, color: colors.textSecondary, fontWeight: fontWeight.medium },
  dateNumber: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, color: colors.white, marginVertical: spacing.xs },
  dateMonth: { fontSize: fontSize.xs, color: colors.textSecondary },
  dateTextSelected: { color: colors.white },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: fontWeight.semibold, color: colors.white, marginBottom: spacing.md, marginTop: spacing.md },
  taskCard: { marginBottom: spacing.sm },
  taskRow: { flexDirection: 'row', alignItems: 'center' },
  taskIndicator: { width: 4, height: 40, borderRadius: 2, backgroundColor: colors.primary, marginRight: spacing.md },
  taskCompleted: { backgroundColor: colors.secondary },
  taskInfo: { flex: 1 },
  taskSubject: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.text },
  taskTextCompleted: { textDecorationLine: 'line-through', color: colors.textSecondary },
  taskTime: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: 2 },
  completedBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' },
  completedText: { color: colors.white, fontWeight: fontWeight.bold },
  addButton: { marginVertical: spacing.md },
  statsCard: { marginBottom: spacing.xl, padding: 0, overflow: 'hidden' },
  statsGradient: { padding: spacing.lg },
  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statItem: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, color: colors.white },
  statLabel: { fontSize: fontSize.sm, color: colors.white, opacity: 0.9, marginTop: spacing.xs },
  statDivider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.3)' },
});
