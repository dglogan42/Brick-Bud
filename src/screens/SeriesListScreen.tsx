import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SERIES_CATALOG } from '../data/series';
import { useCollection } from '../store/CollectionContext';
import { computeSeriesStats } from '../store/stats';
import { colors, radii, spacing, typography } from '../theme/theme';
import { ProgressBar } from '../components/ProgressBar';
import type { RootStackParamList, TabParamList } from '../navigation/types';

type Navigation = NativeStackNavigationProp<RootStackParamList & TabParamList>;

export default function SeriesListScreen() {
  const navigation = useNavigation<Navigation>();
  const { records } = useCollection();

  const rows = useMemo(
    () =>
      SERIES_CATALOG.map((series) => ({
        series,
        stats: computeSeriesStats(series, records),
      })),
    [records]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Series</Text>
        <Text style={styles.screenSubtitle}>{SERIES_CATALOG.length} collectible series</Text>
      </View>
      <FlatList
        data={rows}
        keyExtractor={(row) => row.series.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isComplete = item.stats.ownedCount === item.stats.totalCount;
          return (
            <Pressable
              style={styles.row}
              onPress={() => navigation.navigate('SeriesDetail', { seriesId: item.series.id })}
            >
              <View style={styles.rowBadge}>
                <Text style={styles.rowBadgeText}>{item.series.number}</Text>
              </View>
              <View style={{ flex: 1, gap: spacing.xs }}>
                <View style={styles.rowTitleLine}>
                  <Text style={styles.rowTitle}>{item.series.name}</Text>
                  {isComplete && <Text style={styles.completeTag}>✓ Complete</Text>}
                </View>
                <ProgressBar
                  percent={item.stats.percentOwned}
                  color={isComplete ? colors.success : colors.primary}
                />
                <Text style={styles.rowCount}>
                  {item.stats.ownedCount}/{item.stats.totalCount} · {item.series.releaseYear}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  screenTitle: { ...typography.title, color: colors.text },
  screenSubtitle: { ...typography.body, color: colors.textMuted },
  listContent: { padding: spacing.lg, paddingTop: spacing.sm, gap: spacing.sm },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    alignItems: 'center',
  },
  rowBadge: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.accentYellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBadgeText: { fontWeight: '800', color: colors.text },
  rowTitleLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowTitle: { ...typography.label, color: colors.text, fontSize: 15 },
  completeTag: { ...typography.caption, color: colors.success },
  rowCount: { ...typography.caption, color: colors.textMuted },
});
