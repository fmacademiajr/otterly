import { View, StyleSheet } from 'react-native';
import { Chip, spacing } from '@otterly/design-system';
import type { Difficulty } from './types';

const OPTIONS: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

type Props = {
  value: Difficulty;
  onChange: (d: Difficulty) => void;
};

export function DifficultySelector({ value, onChange }: Props) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Task difficulty">
      {OPTIONS.map((opt) => {
        const selected = opt.value === value;
        return (
          <Chip
            key={opt.value}
            grow
            label={opt.label}
            selected={selected}
            onPress={() => onChange(opt.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={opt.label}
            hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
