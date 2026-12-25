import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Chip } from '../ui';
import { space } from '../../theme';

interface CityFilterProps {
  cities: string[];
  selected: string | null;
  onSelect: (city: string | null) => void;
}

// Chips de cidade: tocar de novo na selecionada volta para toda a diocese.
export function CityFilter({ cities, selected, onSelect }: CityFilterProps) {
  if (cities.length < 2) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.row} accessibilityLabel="Filtrar por cidade">
      <Chip label="Todas as cidades" active={!selected} onPress={() => onSelect(null)} />
      {cities.map((c) => (
        <Chip key={c} label={c} active={selected === c} onPress={() => onSelect(selected === c ? null : c)} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -space.xl },
  row: { gap: 8, alignItems: 'center', paddingHorizontal: space.xl },
});
