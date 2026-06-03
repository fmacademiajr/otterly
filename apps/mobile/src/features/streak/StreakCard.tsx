import { View, Text, StyleSheet } from 'react-native';
import { typography, spacing, radius, useThemedStyles, type ThemeColors } from '@otterly/design-system';
import type { StreakStats } from './streak';

// A calm streak surface. The honest "X of 7 days" sits next to a gentle streak
// count. No fire, no shame, no "you lost it" language.
export function StreakCard({ stats }: { stats: StreakStats }) {
  const styles = useThemedStyles(makeStyles);
  const { currentStreak, daysThisWeek, weekDots } = stats;
  const streakLabel =
    currentStreak > 0
      ? `${currentStreak} day${currentStreak === 1 ? '' : 's'} in a row`
      : 'Ready when you are';

  return (
    <View style={styles.card} accessibilityRole="summary">
      <View style={styles.row}>
        <Text style={styles.streak}>{streakLabel}</Text>
        <Text style={styles.week}>{daysThisWeek} of 7 days</Text>
      </View>
      <View style={styles.dots}>
        {weekDots.map((on, i) => (
          <View
            key={i}
            style={[styles.dot, on ? styles.dotOn : styles.dotOff, i === 6 && styles.dotToday]}
          />
        ))}
      </View>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  streak: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.bodySemibold,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text,
  },
  week: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.num,
    fontVariant: ['tabular-nums'],
    color: colors.textMuted,
  },
  dots: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  dot: {
    flex: 1,
    height: 10,
    borderRadius: radius.pill,
  },
  dotOn: {
    backgroundColor: colors.primary,
  },
  dotOff: {
    backgroundColor: colors.surfaceMuted,
  },
  dotToday: {
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
});
