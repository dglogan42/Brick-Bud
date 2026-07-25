import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SERIES_CATALOG } from '../data/series';
import { useCollection } from '../store/CollectionContext';
import { computeSeriesStats } from '../store/stats';
import { colors, spacing, typography } from '../theme/theme';
import { ProgressBar } from '../components/ProgressBar';
import { FigureRow } from '../components/FigureRow';
import { formatCurrency } from '../utils/format';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'SeriesDetail'>;

export default function SeriesDetailScreen({ route }: Props) {
  const { seriesId } = route.params;
  const series = useMemo(() => SERIES_CATALOG.find((s) => s.id === seriesId), [seriesId]);
  const { records, getRecord, toggleOwned, toggleWishlist, updateRecord } = useCollection();

  const stats = useMemo(
    () => (series ? computeSeriesStats(series, records) : null),
    [series, records]
  );

  if (!series || !stats) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.notFound}>Series not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Text style={styles.count}>
            {stats.ownedCount}/{stats.totalCount}
          </Text>
          <Text style={styles.year}>{series.releaseYear}</Text>
        </View>
        <ProgressBar
          percent={stats.percentOwned}
          color={stats.ownedCount === stats.totalCount ? colors.success : colors.primary}
          height={10}
        />
        {(stats.totalValue > 0 || stats.totalSpent > 0) && (
          <Text style={styles.valueLine}>
            Value {formatCurrency(stats.totalValue)} · Spent {formatCurrency(stats.totalSpent)}
          </Text>
        )}
      </View>
      <FlatList
        data={series.figures}
        keyExtractor={(figure) => figure.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <FigureRow
            figure={item}
            record={getRecord(item.id)}
            onToggleOwned={() => toggleOwned(item.id)}
            onToggleWishlist={() => toggleWishlist(item.id)}
            onUpdate={(patch) => updateRecord(item.id, patch)}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  notFound: { padding: spacing.lg, ...typography.body, color: colors.textMuted },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  count: { fontSize: 22, fontWeight: '800', color: colors.text },
  year: { ...typography.caption, color: colors.textMuted },
  valueLine: { ...typography.caption, color: colors.textMuted },
  listContent: { padding: spacing.lg },
});
