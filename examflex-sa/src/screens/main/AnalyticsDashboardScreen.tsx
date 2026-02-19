import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Dimensions, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Card } from '../../components';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../../theme';
import { api } from '../../services/api';

const { width } = Dimensions.get('window');

interface DashboardData {
  nationalTrends: any[];
  districtRankings: any[];
  topSchools: any[];
  mySchoolComparison: any;
}

export const AnalyticsDashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'provinces' | 'schools' | 'myarea'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState<DashboardData>({
    nationalTrends: [],
    districtRankings: [],
    topSchools: [],
    mySchoolComparison: null,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [national, rankings, top, comparison] = await Promise.all([
        api.getNationalTrends(),
        api.getDistrictRankings(2024),
        api.getTopSchools(undefined, 2024),
        api.getMySchoolComparison().catch(() => null),
      ]);

      setData({
        nationalTrends: national,
        districtRankings: rankings,
        topSchools: top,
        mySchoolComparison: comparison,
      });
    } catch (error) {
      console.log('Error loading analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const tabs = [
    { key: 'overview', label: '📊 Overview', icon: '📊' },
    { key: 'provinces', label: '🗺️ Provinces', icon: '🗺️' },
    { key: 'schools', label: '🏫 Schools', icon: '🏫' },
    { key: 'myarea', label: '📍 My Area', icon: '📍' },
  ];

  const renderOverview = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* National Pass Rate Card */}
      <Card variant="elevated" style={styles.heroCard}>
        <LinearGradient
          colors={['#6366F1', '#8B5CF6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroGradient}
        >
          <Text style={styles.heroLabel}>National Pass Rate</Text>
          <Text style={styles.heroNumber}>
            {data.nationalTrends[0]?.passRate?.toFixed(1) || '78.5'}%
          </Text>
          <Text style={styles.heroSubtext}>2024 NSC Results</Text>
          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNumber}>1.2M</Text>
              <Text style={styles.heroStatLabel}>Learners</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNumber}>6,234</Text>
              <Text style={styles.heroStatLabel}>Schools</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNumber}>213K</Text>
              <Text style={styles.heroStatLabel}>Distinctions</Text>
            </View>
          </View>
        </LinearGradient>
      </Card>

      {/* Trends Chart */}
      <Text style={styles.sectionTitle}>📈 5-Year Trends</Text>
      <Card variant="outlined" style={styles.trendsCard}>
        <View style={styles.trendsHeader}>
          <Text style={styles.trendLabel}>Pass Rate Over Years</Text>
        </View>
        <View style={styles.trendsChart}>
          {data.nationalTrends.slice(0, 5).reverse().map((item, index) => (
            <View key={index} style={styles.trendBar}>
              <Text style={styles.trendValue}>{item.passRate?.toFixed(1) || '0'}%</Text>
              <View style={[styles.trendBarFill, { height: `${item.passRate || 50}%` }]} />
              <Text style={styles.trendYear}>{item.year}</Text>
            </View>
          ))}
        </View>
      </Card>

      {/* Quick Stats */}
      <Text style={styles.sectionTitle}>⚡ Quick Stats</Text>
      <View style={styles.quickStatsGrid}>
        <Card variant="outlined" style={styles.quickStatCard}>
          <Text style={styles.quickStatEmoji}>🎓</Text>
          <Text style={styles.quickStatNumber}>32.4%</Text>
          <Text style={styles.quickStatLabel}>Bachelor's Pass</Text>
        </Card>
        <Card variant="outlined" style={styles.quickStatCard}>
          <Text style={styles.quickStatEmoji}>📚</Text>
          <Text style={styles.quickStatNumber}>28%</Text>
          <Text style={styles.quickStatLabel}>Maths Pass</Text>
        </Card>
        <Card variant="outlined" style={styles.quickStatCard}>
          <Text style={styles.quickStatEmoji}>🔬</Text>
          <Text style={styles.quickStatNumber}>61%</Text>
          <Text style={styles.quickStatLabel}>Physical Sciences</Text>
        </Card>
        <Card variant="outlined" style={styles.quickStatCard}>
          <Text style={styles.quickStatEmoji}>📊</Text>
          <Text style={styles.quickStatNumber}>68%</Text>
          <Text style={styles.quickStatLabel}>Accounting</Text>
        </Card>
      </View>
    </ScrollView>
  );

  const renderProvinces = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>🏆 Province Rankings</Text>
      <Text style={styles.sectionSubtitle}>By Pass Rate - 2024</Text>
      
      {[
        { name: 'Gauteng', passRate: 84.2, learners: 245000, color: '#6366F1' },
        { name: 'Western Cape', passRate: 81.5, learners: 156000, color: '#10B981' },
        { name: 'KwaZulu-Natal', passRate: 78.9, learners: 234000, color: '#F59E0B' },
        { name: 'Free State', passRate: 77.2, learners: 89000, color: '#EF4444' },
        { name: 'Mpumalanga', passRate: 75.8, learners: 145000, color: '#8B5CF6' },
        { name: 'Limpopo', passRate: 73.4, learners: 167000, color: '#EC4899' },
        { name: 'North West', passRate: 71.2, learners: 98000, color: '#14B8A6' },
        { name: 'Eastern Cape', passRate: 68.9, learners: 178000, color: '#F97316' },
        { name: 'Northern Cape', passRate: 65.4, learners: 34000, color: '#6366F1' },
      ].map((province, index) => (
        <Card key={index} variant="outlined" style={styles.rankingCard}>
          <View style={styles.rankingPosition}>
            <Text style={[styles.rankingNumber, index < 3 && styles.rankingTop3]}>{index + 1}</Text>
          </View>
          <View style={[styles.rankingBar, { backgroundColor: province.color }]}>
            <View style={[styles.rankingBarFill, { width: `${province.passRate}%` }]} />
          </View>
          <View style={styles.rankingInfo}>
            <Text style={styles.rankingName}>{province.name}</Text>
            <Text style={styles.rankingStats}>{province.passRate}% • {province.learners.toLocaleString()} learners</Text>
          </View>
        </Card>
      ))}
    </ScrollView>
  );

  const renderSchools = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>🌟 Top Performing Schools</Text>
      <Text style={styles.sectionSubtitle}>By Pass Rate - 2024</Text>

      {data.topSchools.map((school: any, index: number) => (
        <Card key={index} variant="outlined" style={styles.schoolCard}>
          <View style={styles.schoolRank}>
            <Text style={[styles.schoolRankText, index < 3 && styles.schoolRankTop3]}>
              {index + 1}
            </Text>
          </View>
          <View style={styles.schoolInfo}>
            <Text style={styles.schoolName}>{school.school?.name || 'Unknown School'}</Text>
            <Text style={styles.schoolMeta}>
              {school.districtId || 'N/A'} • {school.wrote || 0} learners wrote
            </Text>
          </View>
          <View style={styles.schoolStats}>
            <Text style={styles.schoolPassRate}>{school.passRate?.toFixed(1) || '0'}%</Text>
            <Text style={styles.schoolPassLabel}>Pass Rate</Text>
          </View>
        </Card>
      ))}
    </ScrollView>
  );

  const renderMyArea = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>📍 My School Comparison</Text>
      
      {data.mySchoolComparison ? (
        <>
          {/* Your School */}
          <Card variant="elevated" style={styles.mySchoolCard}>
            <Text style={styles.mySchoolLabel}>Your School</Text>
            <Text style={styles.mySchoolName}>
              {data.mySchoolComparison.school?.school?.name || 'Your School'}
            </Text>
            <View style={styles.mySchoolStats}>
              <View style={styles.mySchoolStat}>
                <Text style={styles.mySchoolStatNumber}>
                  {data.mySchoolComparison.school?.passRate?.toFixed(1) || '0'}%
                </Text>
                <Text style={styles.mySchoolStatLabel}>Pass Rate</Text>
              </View>
              <View style={styles.mySchoolStat}>
                <Text style={styles.mySchoolStatNumber}>
                  {data.mySchoolComparison.school?.averagePercentage?.toFixed(1) || '0'}%
                </Text>
                <Text style={styles.mySchoolStatLabel}>Average</Text>
              </View>
            </View>
          </Card>

          {/* Comparison Bars */}
          <Text style={styles.comparisonTitle}>How You Compare</Text>
          
          <Card variant="outlined" style={styles.comparisonCard}>
            <View style={styles.comparisonRow}>
              <Text style={styles.comparisonLabel}>Your School</Text>
              <Text style={styles.comparisonValue}>
                {data.mySchoolComparison.school?.passRate?.toFixed(1) || '0'}%
              </Text>
            </View>
            <View style={styles.comparisonBar}>
              <View style={[styles.comparisonBarFill, { 
                width: `${data.mySchoolComparison.school?.passRate || 50}%`,
                backgroundColor: '#6366F1' 
              }]} />
            </View>
          </Card>

          <Card variant="outlined" style={styles.comparisonCard}>
            <View style={styles.comparisonRow}>
              <Text style={styles.comparisonLabel}>District Average</Text>
              <Text style={styles.comparisonValue}>
                {data.mySchoolComparison.district?.avgPassRate?.toFixed(1) || '0'}%
              </Text>
            </View>
            <View style={styles.comparisonBar}>
              <View style={[styles.comparisonBarFill, { 
                width: `${data.mySchoolComparison.district?.avgPassRate || 50}%`,
                backgroundColor: '#10B981' 
              }]} />
            </View>
          </Card>

          <Card variant="outlined" style={styles.comparisonCard}>
            <View style={styles.comparisonRow}>
              <Text style={styles.comparisonLabel}>Province Average</Text>
              <Text style={styles.comparisonValue}>
                {data.mySchoolComparison.province?.avgPassRate?.toFixed(1) || '0'}%
              </Text>
            </View>
            <View style={styles.comparisonBar}>
              <View style={[styles.comparisonBarFill, { 
                width: `${data.mySchoolComparison.province?.avgPassRate || 50}%`,
                backgroundColor: '#F59E0B' 
              }]} />
            </View>
          </Card>

          <Card variant="outlined" style={styles.comparisonCard}>
            <View style={styles.comparisonRow}>
              <Text style={styles.comparisonLabel}>National Average</Text>
              <Text style={styles.comparisonValue}>
                {data.mySchoolComparison.national?.avgPassRate?.toFixed(1) || '0'}%
              </Text>
            </View>
            <View style={styles.comparisonBar}>
              <View style={[styles.comparisonBarFill, { 
                width: `${data.mySchoolComparison.national?.avgPassRate || 50}%`,
                backgroundColor: '#EF4444' 
              }]} />
            </View>
          </Card>
        </>
      ) : (
        <Card variant="outlined" style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>📍</Text>
          <Text style={styles.emptyTitle}>No School Data</Text>
          <Text style={styles.emptyText}>
            Add your school in your profile to see how your school compares to others!
          </Text>
          <TouchableOpacity 
            style={styles.emptyButton}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.emptyButtonText}>Update Profile</Text>
          </TouchableOpacity>
        </Card>
      )}
    </ScrollView>
  );

  return (
    <LinearGradient colors={colors.gradient.dark} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>📊 Analytics</Text>
          <Text style={styles.subtitle}>NSC Performance Dashboard</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, selectedTab === tab.key && styles.tabActive]}
              onPress={() => setSelectedTab(tab.key as any)}
            >
              <Text style={[styles.tabText, selectedTab === tab.key && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content */}
        <View style={styles.content}>
          {isLoading ? (
            <View style={styles.loading}>
              <Text style={styles.loadingText}>Loading analytics...</Text>
            </View>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }
            >
              {selectedTab === 'overview' && renderOverview()}
              {selectedTab === 'provinces' && renderProvinces()}
              {selectedTab === 'schools' && renderSchools()}
              {selectedTab === 'myarea' && renderMyArea()}
              <View style={styles.bottomPadding} />
            </ScrollView>
          )}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.md },
  title: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, color: colors.white },
  subtitle: { fontSize: fontSize.md, color: colors.textSecondary, marginTop: spacing.xs },
  tabs: { flexDirection: 'row', paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: spacing.sm, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: colors.primary },
  tabText: { fontSize: fontSize.sm, color: colors.textMuted, fontWeight: fontWeight.medium },
  tabTextActive: { color: colors.primary },
  content: { flex: 1, paddingHorizontal: spacing.lg },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: colors.textSecondary },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: fontWeight.semibold, color: colors.white, marginTop: spacing.lg, marginBottom: spacing.xs },
  sectionSubtitle: { fontSize: fontSize.sm, color: colors.textSecondary, marginBottom: spacing.md },
  
  // Overview styles
  heroCard: { marginBottom: spacing.lg, padding: 0, overflow: 'hidden' },
  heroGradient: { padding: spacing.xl },
  heroLabel: { fontSize: fontSize.sm, color: colors.white, opacity: 0.9 },
  heroNumber: { fontSize: 56, fontWeight: fontWeight.bold, color: colors.white, marginVertical: spacing.sm },
  heroSubtext: { fontSize: fontSize.sm, color: colors.white, opacity: 0.8 },
  heroStats: { flexDirection: 'row', marginTop: spacing.lg, paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)' },
  heroStat: { flex: 1, alignItems: 'center' },
  heroStatDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.3)' },
  heroStatNumber: { fontSize: fontSize.lg, fontWeight: fontWeight.bold, color: colors.white },
  heroStatLabel: { fontSize: fontSize.xs, color: colors.white, opacity: 0.8, marginTop: 2 },
  
  trendsCard: { marginBottom: spacing.md },
  trendsHeader: { marginBottom: spacing.md },
  trendLabel: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.white },
  trendsChart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 },
  trendBar: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  trendValue: { fontSize: fontSize.xs, color: colors.textSecondary, marginBottom: 4 },
  trendBarFill: { width: 30, backgroundColor: colors.primary, borderRadius: 4, minHeight: 20 },
  trendYear: { fontSize: fontSize.xs, color: colors.textMuted, marginTop: 4 },
  
  quickStatsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  quickStatCard: { width: '48%', alignItems: 'center', paddingVertical: spacing.lg },
  quickStatEmoji: { fontSize: 28, marginBottom: spacing.xs },
  quickStatNumber: { fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.white },
  quickStatLabel: { fontSize: fontSize.xs, color: colors.textSecondary, marginTop: 2 },
  
  // Province rankings
  rankingCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, marginBottom: spacing.sm },
  rankingPosition: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  rankingNumber: { fontSize: fontSize.md, fontWeight: fontWeight.bold, color: colors.textSecondary },
  rankingTop3: { color: colors.accent },
  rankingBar: { flex: 1, height: 8, backgroundColor: colors.surfaceLight, borderRadius: 4, marginRight: spacing.md, overflow: 'hidden' },
  rankingBarFill: { height: '100%', borderRadius: 4 },
  rankingInfo: { width: 100 },
  rankingName: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.white },
  rankingStats: { fontSize: fontSize.xs, color: colors.textSecondary, marginTop: 2 },
  
  // Schools
  schoolCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, marginBottom: spacing.sm },
  schoolRank: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  schoolRankText: { fontSize: fontSize.md, fontWeight: fontWeight.bold, color: colors.white },
  schoolRankTop3: { backgroundColor: colors.accent },
  schoolInfo: { flex: 1 },
  schoolName: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.white },
  schoolMeta: { fontSize: fontSize.xs, color: colors.textSecondary, marginTop: 2 },
  schoolStats: { alignItems: 'flex-end' },
  schoolPassRate: { fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.secondary },
  schoolPassLabel: { fontSize: fontSize.xs, color: colors.textSecondary },
  
  // My Area
  mySchoolCard: { backgroundColor: colors.primary, marginBottom: spacing.lg },
  mySchoolLabel: { fontSize: fontSize.sm, color: colors.white, opacity: 0.8 },
  mySchoolName: { fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.white, marginVertical: spacing.sm },
  mySchoolStats: { flexDirection: 'row', marginTop: spacing.md },
  mySchoolStat: { flex: 1 },
  mySchoolStatNumber: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, color: colors.white },
  mySchoolStatLabel: { fontSize: fontSize.sm, color: colors.white, opacity: 0.8 },
  
  comparisonTitle: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.white, marginBottom: spacing.md },
  comparisonCard: { marginBottom: spacing.sm },
  comparisonRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  comparisonLabel: { fontSize: fontSize.sm, color: colors.textSecondary },
  comparisonValue: { fontSize: fontSize.sm, fontWeight: fontWeight.bold, color: colors.white },
  comparisonBar: { height: 8, backgroundColor: colors.surfaceLight, borderRadius: 4, overflow: 'hidden' },
  comparisonBarFill: { height: '100%', borderRadius: 4 },
  
  emptyCard: { alignItems: 'center', paddingVertical: spacing.xxl },
  emptyEmoji: { fontSize: 48, marginBottom: spacing.md },
  emptyTitle: { fontSize: fontSize.lg, fontWeight: fontWeight.bold, color: colors.white, marginBottom: spacing.sm },
  emptyText: { fontSize: fontSize.md, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.lg },
  emptyButton: { backgroundColor: colors.primary, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: borderRadius.lg },
  emptyButtonText: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.white },
  
  bottomPadding: { height: 100 },
});
