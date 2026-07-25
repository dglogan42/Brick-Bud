import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SERIES_CATALOG } from '../data/series';
import { useCollection } from '../store/CollectionContext';
import { computeOverallStats, computeSeriesStats } from '../store/stats';
import { colors, radii, spacing, typography } from '../theme/theme';
import { ProgressBar } from '../components/ProgressBar';
import { StatCard } from '../components/StatCard';
import { formatCurrency, formatPercent } from '../utils/format';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList, TabParamList } from '../navigation/types';

type Navigation = NativeStackNavigationProp<RootStackParamList & TabParamList>;

export default function DashboardScreen() {
  const navigation = useNavigation<Navigation>();
  const { records } = useCollection();

  const overall = useMemo(() => computeOverallStats(SERIES_CATALOG, records), [records]);

  const seriesWithStats = useMemo(
    () =>
      SERIES_CATALOG.map((series) => ({
        series,
        stats: computeSeriesStats(series, records),
      })).sort((a, b) => b.stats.percentOwned - a.stats.percentOwned),
    [records]
  );

  const inProgress = seriesWithStats.filter(
    (s) => s.stats.ownedCount > 0 && s.stats.ownedCount < s.stats.totalCount
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.screenTitle}>My Collection</Text>
        <Text style={styles.screenSubtitle}>
          {overall.ownedCount} of {overall.totalCount} figures collected
        </Text>

        <View style={styles.progressCard}>
          <View style={styles.progressHeaderRow}>
            <Text style={styles.progressPercent}>{formatPercent(overall.percentOwned)}</Text>
            <Text style={styles.progressSub}>
              {overall.completeSeriesCount}/{overall.seriesCount} series complete
            </Text>
          </View>
          <ProgressBar percent={overall.percentOwned} height={12} />
        </View>

        <View style={styles.statsRow}>
          <StatCard label="Owned" value={String(overall.ownedCount)} accent={colors.success} />
          <StatCard label="Wishlist" value={String(overall.wishlistCount)} accent={colors.wishlist} />
        </View>
        <View style={styles.statsRow}>
          <StatCard label="Collection value" value={formatCurrency(overall.totalValue)} />
          <StatCard label="Total spent" value={formatCurrency(overall.totalSpent)} />
        </View>

        {inProgress.length > 0 && (
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionTitle}>Almost there</Text>
            {inProgress.slice(0, 5).map(({ series, stats }) => (
              <Pressable
                key={series.id}
                style={styles.miniSeriesRow}
                onPress={() => navigation.navigate('SeriesDetail', { seriesId: series.id })}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.miniSeriesName}>{series.name}</Text>
                  <ProgressBar percent={stats.percentOwned} height={6} />
                </View>
                <Text style={styles.miniSeriesCount}>
                  {stats.ownedCount}/{stats.totalCount}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>All series</Text>
          <Pressable style={styles.linkRow} onPress={() => navigation.navigate('SeriesList')}>
            <Text style={styles.linkRowText}>Browse all {overall.seriesCount} series</Text>
            <Text style={styles.chevron}>{'›'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.md },
  screenTitle: { ...typography.title, color: colors.text },
  screenSubtitle: { ...typography.body, color: colors.textMuted, marginBottom: spacing.sm },
  progressCard: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  progressHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  progressPercent: { fontSize: 32, fontWeight: '800', color: colors.primary },
  progressSub: { ...typography.caption, color: colors.textMuted },
  statsRow: { flexDirection: 'row', gap: spacing.md },
  sectionBlock: { marginTop: spacing.md, gap: spacing.sm },
  sectionTitle: { ...typography.heading, color: colors.text },
  miniSeriesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  miniSeriesName: { ...typography.label, color: colors.text, marginBottom: spacing.xs },
  miniSeriesCount: { ...typography.caption, color: colors.textMuted },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  linkRowText: { ...typography.body, color: colors.text },
  chevron: { fontSize: 20, color: colors.textMuted },
});
