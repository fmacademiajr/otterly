import { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { Redirect, useRouter, useFocusEffect } from 'expo-router';
import { Button, typography, spacing, radius, useThemedStyles, useTheme, type ThemeColors } from '@otterly/design-system';
import { CompletionCard } from '../../src/components/CompletionCard';
import { useSession } from '../../src/lib/session';
import { getProfile, type Profile } from '../../src/lib/profile';
import { getLatestTask, setTaskCompleted } from '../../src/lib/tasks';
import { getActiveDates, localDateString } from '../../src/lib/activity';
import { closeStaleSessions, getOpenSession } from '../../src/lib/bodyDouble';
import { refreshDailyReminder } from '../../src/lib/reminders';
import { computeStreak, type StreakStats } from '../../src/features/streak/streak';
import { StreakCard } from '../../src/features/streak/StreakCard';
import type { Step, Task } from '../../src/features/shrink/types';

// Home tab. Auth gate plus a live "today" view:
//   - No session → /onboarding/welcome (start fresh)
//   - Session but no profile → /onboarding/name (mid-onboarding drop-off: the
//     user already shrank a task and has a session, they just need to finish
//     naming. Sending them to /welcome would re-trigger first-shrink.)
//   - Otherwise → greeting + the current task and its step progress
export default function HomeTab() {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const router = useRouter();
  const { session, loading: sessionLoading } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [task, setTask] = useState<Task | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [streak, setStreak] = useState<StreakStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [openRoom, setOpenRoom] = useState<{ taskId: string | null } | null>(null);

  // Reload every time Home gains focus, so progress made on the Shrink tab shows.
  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      if (sessionLoading) return;
      if (!session) {
        setLoading(false);
        return;
      }
      setLoading(true);
      Promise.all([
        getProfile(session.user.id),
        getLatestTask(),
        // Non-fatal: degrades to no streak card until the daily_activity table exists.
        getActiveDates().catch(() => [] as string[]),
        // Lazy abandonment closure first, then check for a live room to resume.
        closeStaleSessions()
          .then(() => getOpenSession())
          .catch(() => null),
      ])
        .then(([p, latest, dates, open]) => {
          if (!mounted) return;
          setProfile(p);
          setTask(latest?.task ?? null);
          setSteps(latest?.steps ?? []);
          setStreak(dates.length > 0 ? computeStreak(dates, localDateString()) : null);
          // Keep the daily reminder's copy in step with the real week.
          const days = dates.length > 0 ? computeStreak(dates, localDateString()).daysThisWeek : 0;
          refreshDailyReminder(p?.reminder_time ?? null, days).catch(() => {});
          setOpenRoom(open ? { taskId: open.taskId } : null);
        })
        .catch(() => {
          if (!mounted) return;
          setProfile(null);
        })
        .finally(() => {
          if (!mounted) return;
          setLoading(false);
        });
      return () => {
        mounted = false;
      };
    }, [session, sessionLoading]),
  );

  // Persist completion once when every step is done. Lives in an effect so it
  // fires per state change, not per render, and updates local state so the
  // guard holds.
  useEffect(() => {
    if (!task || task.completedAt || steps.length === 0) return;
    if (!steps.every((s) => s.isDone)) return;
    const completedAt = new Date().toISOString();
    setTaskCompleted(task.id, true)
      .then(() => setTask((t) => (t && t.id === task.id ? { ...t, completedAt } : t)))
      .catch(() => {});
  }, [task, steps]);

  if (sessionLoading || loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!session) {
    return <Redirect href="/onboarding/welcome" />;
  }

  if (!profile) {
    return <Redirect href="/onboarding/name" />;
  }

  const doneCount = steps.filter((s) => s.isDone).length;
  const total = steps.length;
  const allDone = total > 0 && doneCount === total;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.greeting}>
        {profile.display_name ? `Hi, ${profile.display_name}` : 'Hi there'}
      </Text>

      {streak && <StreakCard stats={streak} />}

      {openRoom && (
        <View style={[styles.card, styles.resumeCard]}>
          <Text style={styles.cardLabel}>Your room is still open</Text>
          <Text style={styles.cardBody}>You stepped away. Come back when you're ready.</Text>
          <View style={styles.cardAction}>
            <Button
              label="Go back in"
              variant="secondary"
              onPress={() =>
                router.push(
                  openRoom.taskId
                    ? `/room?taskId=${openRoom.taskId}&from=home_card`
                    : '/room?from=home_card',
                )
              }
            />
          </View>
        </View>
      )}

      {!task && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Nothing on your plate yet</Text>
          <Text style={styles.cardBody}>
            Pick one thing you have been avoiding. We will break it into small steps you
            can actually start.
          </Text>
          <View style={styles.cardAction}>
            <Button label="Shrink a task" onPress={() => router.push('/shrink')} />
            <Button
              label="Just sit with me"
              variant="ghost"
              onPress={() => router.push('/room?from=home_card')}
            />
          </View>
        </View>
      )}

      {task && !allDone && (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Your current task</Text>
          <Text style={styles.cardTitle}>{task.title}</Text>
          <View style={styles.progressRow}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${pct}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {doneCount} of {total} steps
            </Text>
          </View>
          <View style={styles.cardAction}>
            <Button
              label="Sit with me on this"
              onPress={() => router.push(`/room?taskId=${task.id}&from=home_card`)}
            />
            <Button label="Keep going" variant="ghost" onPress={() => router.push('/shrink')} />
          </View>
        </View>
      )}

      {task && allDone && (
        <CompletionCard
          eyebrow="Done"
          title="You did it"
          body={`${task.title}. The one that was hard to start. Finished.`}
          buttonLabel="Shrink another"
          onPress={() => router.push('/shrink')}
        />
      )}

      {task && allDone && !session.user.email && (
        <View style={styles.emailNudge}>
          <Button
            label="Add an email so this is saved"
            variant="ghost"
            onPress={() => router.push('/settings')}
          />
        </View>
      )}
    </ScrollView>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing['3xl'],
    paddingBottom: spacing['2xl'],
  },
  greeting: {
    fontSize: typography.fontSize['3xl'],
    fontFamily: typography.fontFamily.display,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  cardLabel: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bodySemibold,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textSubtle,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardTitle: {
    fontSize: typography.fontSize.xl,
    fontFamily: typography.fontFamily.display,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  cardBody: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.body,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
    color: colors.textMuted,
  },
  progressRow: {
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  progressTrack: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  progressFill: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  progressText: {
    marginTop: spacing.sm,
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.num,
    fontVariant: ['tabular-nums'],
    color: colors.textMuted,
  },
  cardAction: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  resumeCard: { marginBottom: spacing.lg },
  emailNudge: { marginTop: spacing.sm },
});
