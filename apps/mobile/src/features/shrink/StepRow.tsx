import { View, Text, Pressable, StyleSheet } from 'react-native';
import { spacing, radius, typography, useThemedStyles, type ThemeColors } from '@otterly/design-system';
import { Button } from '@otterly/design-system';
import { StepTimer } from './StepTimer';
import type { Step } from './types';

type Props = {
  step: Step;
  onToggleDone: (id: string, next: boolean) => void;
  onReshrink: (step: Step) => void;
  reshrinking?: boolean;
};

export function StepRow({ step, onToggleDone, onReshrink, reshrinking = false }: Props) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        {/* Circular checkbox */}
        <Pressable
          onPress={() => onToggleDone(step.id, !step.isDone)}
          style={[styles.checkbox, step.isDone && styles.checkboxDone]}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: step.isDone }}
          accessibilityLabel={step.isDone ? 'Mark step undone' : 'Mark step done'}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          {step.isDone && <Text style={styles.checkmark}>✓</Text>}
        </Pressable>

        {/* Step text */}
        <Text
          style={[styles.stepText, step.isDone && styles.stepTextDone]}
          numberOfLines={0}
        >
          {step.text}
        </Text>
      </View>

      {/* Timer + Break it down */}
      <View style={styles.bottomRow}>
        <StepTimer />
        <Button
          label={reshrinking ? 'Breaking it down...' : 'Break it down'}
          variant="ghost"
          size="sm"
          onPress={() => onReshrink(step)}
          disabled={reshrinking}
        />
      </View>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    flexShrink: 0,
  },
  checkboxDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  checkmark: {
    color: colors.textOnPrimary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    lineHeight: 16,
  },
  stepText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
  },
  stepTextDone: {
    color: colors.textSubtle,
    textDecorationLine: 'line-through',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
});
