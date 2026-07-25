import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet, LayoutAnimation, Platform, UIManager } from 'react-native';
import { Figure, FigureRecord } from '../types/models';
import { colors, radii, spacing, typography } from '../theme/theme';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function FigureRow({
  figure,
  record,
  seriesLabel,
  onToggleOwned,
  onToggleWishlist,
  onUpdate,
}: {
  figure: Figure;
  record: FigureRecord;
  seriesLabel?: string;
  onToggleOwned: () => void;
  onToggleWishlist: () => void;
  onUpdate: (patch: Partial<FigureRecord>) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [purchasePrice, setPurchasePrice] = useState(
    record.purchasePrice != null ? String(record.purchasePrice) : ''
  );
  const [estimatedValue, setEstimatedValue] = useState(
    record.estimatedValue != null ? String(record.estimatedValue) : ''
  );
  const [notes, setNotes] = useState(record.notes ?? '');

  const toggleExpanded = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded((e) => !e);
  };

  const commitNumber = (key: 'purchasePrice' | 'estimatedValue', text: string) => {
    const parsed = parseFloat(text);
    onUpdate({ [key]: Number.isFinite(parsed) ? parsed : undefined });
  };

  return (
    <View style={[styles.card, record.owned && styles.cardOwned]}>
      <Pressable style={styles.mainRow} onPress={toggleExpanded}>
        <View style={[styles.avatar, record.owned && styles.avatarOwned]}>
          <Text style={[styles.avatarText, record.owned && styles.avatarTextOwned]}>
            {initials(figure.name)}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{figure.name}</Text>
          {seriesLabel && <Text style={styles.subLine}>{seriesLabel}</Text>}
          {record.owned && (record.purchasePrice != null || record.estimatedValue != null) && (
            <Text style={styles.subLine}>
              {record.purchasePrice != null ? `Paid $${record.purchasePrice.toFixed(2)}` : ''}
              {record.purchasePrice != null && record.estimatedValue != null ? ' · ' : ''}
              {record.estimatedValue != null ? `Worth $${record.estimatedValue.toFixed(2)}` : ''}
            </Text>
          )}
        </View>
        <Pressable
          hitSlop={8}
          onPress={onToggleWishlist}
          style={[styles.iconButton, record.wishlist && styles.iconButtonActiveWishlist]}
        >
          <Text style={[styles.iconGlyph, record.wishlist && styles.iconGlyphActive]}>♥</Text>
        </Pressable>
        <Pressable
          hitSlop={8}
          onPress={onToggleOwned}
          style={[styles.iconButton, record.owned && styles.iconButtonActiveOwned]}
        >
          <Text style={[styles.iconGlyph, record.owned && styles.iconGlyphActive]}>✓</Text>
        </Pressable>
      </Pressable>

      {expanded && (
        <View style={styles.details}>
          <View style={styles.fieldRow}>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Purchase price</Text>
              <TextInput
                style={styles.input}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                value={purchasePrice}
                onChangeText={setPurchasePrice}
                onEndEditing={() => commitNumber('purchasePrice', purchasePrice)}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Estimated value</Text>
              <TextInput
                style={styles.input}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                value={estimatedValue}
                onChangeText={setEstimatedValue}
                onEndEditing={() => commitNumber('estimatedValue', estimatedValue)}
              />
            </View>
          </View>
          <Text style={styles.fieldLabel}>Notes</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            placeholder="Condition, trade info, where you got it…"
            placeholderTextColor={colors.textMuted}
            value={notes}
            onChangeText={setNotes}
            onEndEditing={() => onUpdate({ notes: notes.trim() ? notes : undefined })}
            multiline
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardOwned: {
    borderColor: colors.success,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.trackFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarOwned: { backgroundColor: colors.success },
  avatarText: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  avatarTextOwned: { color: '#FFFFFF' },
  name: { ...typography.body, color: colors.text },
  subLine: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonActiveWishlist: { backgroundColor: colors.wishlist, borderColor: colors.wishlist },
  iconButtonActiveOwned: { backgroundColor: colors.success, borderColor: colors.success },
  iconGlyph: { fontSize: 14, color: colors.textMuted },
  iconGlyphActive: { color: '#FFFFFF' },
  details: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  fieldRow: { flexDirection: 'row', gap: spacing.sm },
  field: { flex: 1 },
  fieldLabel: { ...typography.caption, color: colors.textMuted, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    color: colors.text,
    backgroundColor: colors.bg,
  },
  notesInput: { minHeight: 60, textAlignVertical: 'top' },
});
