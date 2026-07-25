import { CollectionState, Series } from '../types/models';

export interface SeriesStats {
  ownedCount: number;
  totalCount: number;
  percentOwned: number;
  totalValue: number;
  totalSpent: number;
}

export function computeSeriesStats(series: Series, records: CollectionState): SeriesStats {
  let ownedCount = 0;
  let totalValue = 0;
  let totalSpent = 0;
  for (const figure of series.figures) {
    const record = records[figure.id];
    if (record?.owned) {
      ownedCount += 1;
      totalValue += record.estimatedValue ?? 0;
      totalSpent += record.purchasePrice ?? 0;
    }
  }
  const totalCount = series.figures.length;
  return {
    ownedCount,
    totalCount,
    percentOwned: totalCount === 0 ? 0 : ownedCount / totalCount,
    totalValue,
    totalSpent,
  };
}

export interface OverallStats {
  ownedCount: number;
  totalCount: number;
  percentOwned: number;
  totalValue: number;
  totalSpent: number;
  completeSeriesCount: number;
  seriesCount: number;
  wishlistCount: number;
}

export function computeOverallStats(catalog: Series[], records: CollectionState): OverallStats {
  let ownedCount = 0;
  let totalCount = 0;
  let totalValue = 0;
  let totalSpent = 0;
  let completeSeriesCount = 0;
  let wishlistCount = 0;

  for (const series of catalog) {
    const stats = computeSeriesStats(series, records);
    ownedCount += stats.ownedCount;
    totalCount += stats.totalCount;
    totalValue += stats.totalValue;
    totalSpent += stats.totalSpent;
    if (stats.totalCount > 0 && stats.ownedCount === stats.totalCount) {
      completeSeriesCount += 1;
    }
  }

  for (const key of Object.keys(records)) {
    if (records[key]?.wishlist) wishlistCount += 1;
  }

  return {
    ownedCount,
    totalCount,
    percentOwned: totalCount === 0 ? 0 : ownedCount / totalCount,
    totalValue,
    totalSpent,
    completeSeriesCount,
    seriesCount: catalog.length,
    wishlistCount,
  };
}
