import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SERIES_CATALOG } from '../data/series';
import { useCollection } from '../store/CollectionContext';
import { colors, spacing, typography } from '../theme/theme';
import { FigureRow } from '../components/FigureRow';
import type { Figure } from '../types/models';

interface WishlistEntry {
  figure: Figure;
  seriesLabel: string;
}

export default function WishlistScreen() {
  const { records, getRecord, toggleOwned, toggleWishlist, updateRecord } = useCollection();

  const entries = useMemo<WishlistEntry[]>(() => {
    const result: WishlistEntry[] = [];
    for (const series of SERIES_CATALOG) {
      for (const figure of series.figures) {
        if (records[figure.id]?.wishlist) {
          result.push({ figure, seriesLabel: series.name });
        }
      }
    }
    return result;
  }, [records]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Wishlist</Text>
        <Text style={styles.screenSubtitle}>
          {entries.length === 0
            ? 'Tap the heart on any figure to add it here'
            : `${entries.length} figure${entries.length === 1 ? '' : 's'} you're after`}
        </Text>
      </View>
      {entries.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyGlyph}>♥</Text>
          <Text style={styles.emptyText}>Your wishlist is empty.</Text>
          <Text style={styles.emptySubtext}>
            Browse a series and tap the heart icon on figures you're hunting for.
          </Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(entry) => entry.figure.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <FigureRow
              figure={item.figure}
              seriesLabel={item.seriesLabel}
              record={getRecord(item.figure.id)}
              onToggleOwned={() => toggleOwned(item.figure.id)}
              onToggleWishlist={() => toggleWishlist(item.figure.id)}
              onUpdate={(patch) => updateRecord(item.figure.id, patch)}
            />
          )}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  screenTitle: { ...typography.title, color: colors.text },
  screenSubtitle: { ...typography.body, color: colors.textMuted },
  listContent: { padding: spacing.lg, paddingTop: spacing.sm },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.xs },
  emptyGlyph: { fontSize: 40, color: colors.wishlist, marginBottom: spacing.sm },
  emptyText: { ...typography.heading, color: colors.text },
  emptySubtext: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
});
