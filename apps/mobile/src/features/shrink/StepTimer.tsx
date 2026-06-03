import { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { spacing, radius, typography, useThemedStyles, type ThemeColors } from '@otterly/design-system';

const DURATIONS = [5, 10, 25] as const;

type Phase = 'idle' | 'running' | 'paused' | 'done';

function formatTime(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function StepTimer() {
  const styles = useThemedStyles(makeStyles);
  const [selected, setSelected] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  // ReturnType<typeof setInterval> is safe on both web (number) and native (NodeJS.Timeout)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTick = () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    if (phase !== 'running') return;

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          setPhase('done');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return clearTick;
  }, [phase]);

  const handlePick = (mins: number) => {
    clearTick();
    setSelected(mins);
    setRemaining(mins * 60);
    setPhase('running');
  };

  const handleToggle = () => {
    if (phase === 'running') setPhase('paused');
    else if (phase === 'paused') setPhase('running');
    else if (phase === 'done' && selected !== null) {
      setRemaining(selected * 60);
      setPhase('running');
    }
  };

  const handleReset = () => {
    clearTick();
    setSelected(null);
    setRemaining(0);
    setPhase('idle');
  };

  if (phase === 'idle') {
    return (
      <View style={styles.row}>
        {DURATIONS.map((m) => (
          <Pressable
            key={m}
            onPress={() => handlePick(m)}
            style={styles.durationChip}
            accessibilityRole="button"
            accessibilityLabel={`${m} minute timer`}
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
          >
            <Text style={styles.durationText}>{m}m</Text>
          </Pressable>
        ))}
      </View>
    );
  }

  const isDone = phase === 'done';

  return (
    <View style={styles.row}>
      <Text style={[styles.countdown, isDone && styles.countdownDone]}>
        {isDone ? 'Done' : formatTime(remaining)}
      </Text>
      <Pressable
        onPress={handleToggle}
        style={styles.controlBtn}
        accessibilityRole="button"
        accessibilityLabel={phase === 'running' ? 'Pause timer' : 'Start timer'}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      >
        <Text style={styles.controlText}>{phase === 'running' ? 'Pause' : 'Start'}</Text>
      </Pressable>
      <Pressable
        onPress={handleReset}
        style={styles.controlBtn}
        accessibilityRole="button"
        accessibilityLabel="Reset timer"
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      >
        <Text style={styles.controlText}>Reset</Text>
      </Pressable>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  durationChip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  durationText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.numMedium,
    fontVariant: ['tabular-nums'],
    fontWeight: typography.fontWeight.medium,
    color: colors.textMuted,
  },
  countdown: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.numSemibold,
    fontVariant: ['tabular-nums'],
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
    minWidth: 44,
  },
  countdownDone: {
    color: colors.success,
  },
  controlBtn: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  controlText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bodyMedium,
    fontWeight: typography.fontWeight.medium,
    color: colors.textMuted,
  },
});
