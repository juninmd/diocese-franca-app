import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, FadeIn } from '../ui';
import { MassRow } from './MassRow';
import { NowLine } from './NowLine';
import { splitPast } from './massUtils';
import { colors, TOUCH } from '../../theme';
import type { MassWithChurch } from '../../types';

interface MassRowsProps {
  items: MassWithChurch[];
  isToday: boolean;
  /** "HH:MM" no relógio de Franca. */
  now: string;
  nextId: number | null;
  reminders: Record<number, boolean>;
  onOpenChurch: (churchId: number) => void;
  onRemind: (item: MassWithChurch) => void;
}

// Missas de um dia. Hoje, as que já passaram ficam recolhidas: a primeira linha é a que ainda dá tempo.
export function MassRows({ items, isToday, now, nextId, reminders, onOpenChurch, onRemind }: MassRowsProps) {
  const [showPast, setShowPast] = useState(false);
  const { past, upcoming } = isToday ? splitPast(items, now) : { past: [], upcoming: items };
  const label = past.length === 1 ? '1 missa que já passou' : `${past.length} missas que já passaram`;
  const row = (item: MassWithChurch, i: number, isPast: boolean) => (
    <FadeIn key={item.id} index={i} style={styles.item}>
      {item.id === nextId ? <NowLine /> : null}
      <MassRow item={item} isNext={item.id === nextId} past={isPast} reminderSet={!!reminders[item.id]} onOpenChurch={onOpenChurch} onRemind={onRemind} />
    </FadeIn>
  );
  return (
    <>
      {past.length > 0 ? (
        <TouchableOpacity activeOpacity={0.8} accessibilityRole="button" accessibilityState={{ expanded: showPast }} style={styles.toggle} onPress={() => setShowPast((v) => !v)}>
          <Text variant="label" style={styles.toggleText}>{showPast ? 'Ocultar' : 'Ver'} {label}</Text>
          <Ionicons name={showPast ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
        </TouchableOpacity>
      ) : null}
      {showPast ? past.map((item, i) => row(item, i, true)) : null}
      {upcoming.length === 0 ? <Text variant="body" style={styles.done}>As missas de hoje já passaram.</Text> : null}
      {upcoming.map((item, i) => row(item, i, false))}
    </>
  );
}

const styles = StyleSheet.create({
  item: { gap: 10 },
  toggle: { minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: colors.line },
  toggleText: { color: colors.muted },
  done: { color: colors.muted, paddingVertical: 8 },
});
