import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, AppState, ActivityIndicator } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import {
  Button,
  typography,
  spacing,
  radius,
  useTheme,
  useThemedStyles,
  type ThemeColors,
} from '@otterly/design-system';
import { useSession } from '../src/lib/session';
import { getProfile } from '../src/lib/profile';
import { getTaskById, getLatestTask, setStepDone } from '../src/lib/tasks';
import { recordActivityToday } from '../src/lib/activity';
import { shrinkTask } from '../src/lib/shrink';
import {
  startSession,
  endSession,
  touchSession,
  recordScoringEvent,
  fetchGreeting,
  CANNED_GREETING,
  type EnteredFrom,
} from '../src/lib/bodyDouble';
import { CompletionCard } from '../src/components/CompletionCard';
import type { Step, Task } from '../src/features/shrink/types';

// The Sit-With-Me Room (design doc 2026-06-05). Active presence, not chat:
// one greeting, then quiet company. The breathing pulse is the presence
// carrier (premise 2, amended). Standalone entry (no taskId) is supported —
// loads the latest task or sits tasklessly. Recurring check-ins every interval.
// Stuck re-shrinks the current step at lib level. Done here does NOT write
// daily_activity — only step completions do, so the streak's meaning stays intact.

const CHECKIN_MS = 10 * 60 * 1000;

/** Client-only id for local sub-steps; no DB row exists for these. */
function localId(parentId: string, index: number): string {
  return `${parentId}-local-${index}-${Date.now()}`;
}

type RoomPhase = 'loading' | 'sitting' | 'checkin' | 'ended';

export default function Room() {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ taskId?: string; from?: string; checkinSec?: string }>();
  const { session, loading: sessionLoading } = useSession();

  const [phase, setPhase] = useState<RoomPhase>('loading');
  const [task, setTask] = useState<Task | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [greeting, setGreeting] = useState<string | null>(null);
  const [ackLine, setAckLine] = useState<string | null>(null);
  const [reshrinking, setReshrinking] = useState(false);
  const sessionIdRef = useRef<string | null>(null);

  // Dev-only short check-in for web verification; never reachable in prod.
  const checkinMs =
    __DEV__ && params.checkinSec ? Math.max(5, Number(params.checkinSec)) * 1000 : CHECKIN_MS;

  const currentStep = steps.find((s) => !s.isDone) ?? null;

  // Enter: load task, open the session, fetch the greeting.
  useEffect(() => {
    if (sessionLoading || !session) return;
    let mounted = true;
    (async () => {
      try {
        const taskId = typeof params.taskId === 'string' ? params.taskId : null;
        // No taskId = standalone entry (Home "Just sit with me", reminder tap).
        // Latest task if one is live, otherwise taskless company.
        const loaded = taskId ? await getTaskById(taskId) : await getLatestTask().catch(() => null);
        if (!mounted) return;
        if (loaded) {
          setTask(loaded.task);
          setSteps(loaded.steps);
        }

        const from: EnteredFrom =
          params.from === 'home_card' ? 'home_card'
          : params.from === 'reminder_link' ? 'reminder_link'
          : 'task_button';
        const s = await startSession(loaded?.task.id ?? null, from);
        if (!mounted) return;
        sessionIdRef.current = s.id;
        setPhase('sitting');

        // Greeting resolves to the canned line on timeout/failure; never blocks.
        if (loaded) {
          const profile = await getProfile(session.user.id).catch(() => null);
          const firstStep = loaded.steps.find((st) => !st.isDone);
          const line = await fetchGreeting(
            loaded.task.title,
            firstStep?.text ?? null,
            profile?.display_name ?? null,
          );
          if (mounted) setGreeting(line);
        } else if (mounted) {
          setGreeting(CANNED_GREETING);
        }
      } catch {
        // Entry failed (startSession collision or network) — never strand the
        // user on a spinner. Home is always a safe landing.
        if (mounted) router.replace('/');
      }
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, sessionLoading]);

  // A quiet check-in every interval, for as long as the user sits. Recurring
  // presence is what body-doubling is; one ping is not a session. Timers are
  // throttled in background tabs, which is fine: the check-in is a nudge, the
  // metric is event-derived (design doc).
  useEffect(() => {
    if (phase !== 'sitting') return;
    const t = setTimeout(() => {
      setPhase((p) => (p === 'sitting' ? 'checkin' : p));
    }, checkinMs);
    return () => clearTimeout(t);
  }, [phase, checkinMs]);

  // Foreground = liveness only. Never a scoring event.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && sessionIdRef.current) {
        touchSession(sessionIdRef.current).catch(() => {});
      }
    });
    return () => sub.remove();
  }, []);

  const handleToggleStep = useCallback(
    (step: Step) => {
      setSteps((prev) => prev.map((s) => (s.id === step.id ? { ...s, isDone: true } : s)));
      // Step completion is the streak currency (and a scoring event).
      recordActivityToday().catch(() => {});
      if (!step.isLocal) setStepDone(step.id, true).catch(() => {});
      if (sessionIdRef.current) recordScoringEvent(sessionIdRef.current).catch(() => {});
    },
    [],
  );

  const handleCheckinYes = useCallback(() => {
    if (sessionIdRef.current) recordScoringEvent(sessionIdRef.current, 'yes').catch(() => {});
    setAckLine("Good. I'm still here.");
    setPhase('sitting');
  }, []);

  const handleCheckinStuck = useCallback(async () => {
    if (sessionIdRef.current) recordScoringEvent(sessionIdRef.current, 'stuck').catch(() => {});
    setPhase('sitting');
    if (!currentStep) return;
    setReshrinking(true);
    try {
      const { steps: subTexts } = await shrinkTask(currentStep.text, 'hard', { substep: true });
      const subSteps: Step[] = subTexts.map((text, i) => ({
        id: localId(currentStep.id, i),
        text,
        isDone: false,
        position: currentStep.position + i,
        isLocal: true,
      }));
      setSteps((prev) => {
        const next: Step[] = [];
        prev.forEach((s) => {
          if (s.id === currentStep.id) next.push(...subSteps);
          else next.push(s);
        });
        return next.map((s, i) => ({ ...s, position: i }));
      });
      setAckLine('Smaller pieces. Take the first one.');
    } catch {
      setAckLine("Couldn't shrink it further right now. Stay with the step as it is.");
    } finally {
      setReshrinking(false);
    }
  }, [currentStep]);

  const handleDone = useCallback(() => {
    // endSession('done') appends the scoring event itself, atomically with the
    // close (a separate recordScoringEvent call would race the ended_at guard).
    if (sessionIdRef.current) {
      endSession(sessionIdRef.current, 'done').catch(() => {});
    }
    setPhase('ended');
  }, []);

  // The room sits outside the auth-gated tab group, and a stale reminder tap
  // can deep-link here after sign-out or account deletion. Without this gate
  // the entry effect never runs and the spinner spins forever.
  if (!sessionLoading && !session) {
    return <Redirect href="/onboarding/welcome" />;
  }

  if (sessionLoading || phase === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (phase === 'ended') {
    return (
      <View style={styles.endedContainer}>
        <CompletionCard
          eyebrow="Session done"
          title="That counts."
          body="However far you got, you started."
          buttonLabel="Back home"
          onPress={() => router.replace('/')}
        />
        <View style={styles.endedSecondary}>
          <Button label="Back to the steps" variant="ghost" onPress={() => router.replace('/shrink')} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <BreathingPulse />

      {greeting != null ? (
        <Animated.Text entering={FadeIn.duration(600)} style={styles.greeting}>
          {greeting}
        </Animated.Text>
      ) : (
        <Text style={styles.greetingPlaceholder}> </Text>
      )}

      {task && (
        <View style={styles.taskBlock}>
          <Text style={styles.taskTitle} numberOfLines={2}>
            {task.title}
          </Text>
          {currentStep ? (
            <Pressable
              onPress={() => handleToggleStep(currentStep)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: false }}
              accessibilityLabel="Mark step done"
              style={styles.stepRow}
            >
              <View style={styles.stepCircle} />
              <Text style={styles.stepText}>
                {reshrinking ? 'Breaking it down...' : currentStep.text}
              </Text>
            </Pressable>
          ) : (
            <Text style={styles.allDone}>Every step is done.</Text>
          )}
        </View>
      )}

      {phase === 'checkin' ? (
        <Animated.View entering={FadeIn.duration(400)} style={styles.checkinBlock}>
          <Text style={styles.checkinText}>Still with it?</Text>
          <View style={styles.checkinActions}>
            <Button label="Yes" variant="secondary" size="sm" onPress={handleCheckinYes} />
            <Button label="Stuck" variant="secondary" size="sm" onPress={handleCheckinStuck} />
          </View>
        </Animated.View>
      ) : (
        ackLine != null && (
          <Animated.Text entering={FadeIn.duration(400)} style={styles.ack}>
            {ackLine}
          </Animated.Text>
        )
      )}

      <View style={styles.footer}>
        <Button label="Done for now" variant="ghost" onPress={handleDone} />
      </View>
    </View>
  );
}

// The presence carrier: a slow 4-second breath, looping. Calm, no bounce.
function BreathingPulse() {
  const styles = useThemedStyles(makeStyles);
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withTiming(1.12, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.pulseWrap}>
      <Animated.View testID="breathing-pulse" style={[styles.pulse, animatedStyle]} />
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing['2xl'],
    paddingBottom: spacing.lg,
    alignItems: 'center',
    gap: spacing.lg,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  endedContainer: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
  },
  endedSecondary: { marginTop: spacing.sm },
  pulseWrap: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulse: {
    width: 88,
    height: 88,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySurface,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  greeting: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.displayItalic,
    fontStyle: 'italic',
    color: colors.text,
    textAlign: 'center',
    lineHeight: typography.fontSize.lg * typography.lineHeight.normal,
    maxWidth: 420,
  },
  greetingPlaceholder: {
    fontSize: typography.fontSize.lg,
    lineHeight: typography.fontSize.lg * typography.lineHeight.normal,
  },
  taskBlock: {
    width: '100%',
    maxWidth: 480,
    gap: spacing.md,
    marginTop: spacing.base,
  },
  taskTitle: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.bodyMedium,
    color: colors.textMuted,
    textAlign: 'center',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.base,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.border,
    marginTop: 1,
  },
  stepText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.body,
    color: colors.text,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
  },
  allDone: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.body,
    color: colors.success,
    textAlign: 'center',
  },
  checkinBlock: {
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.base,
  },
  checkinText: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.bodyMedium,
    color: colors.text,
  },
  checkinActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  ack: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.body,
    color: colors.textSubtle,
    marginTop: spacing.base,
    textAlign: 'center',
  },
  footer: {
    marginTop: 'auto',
  },
});
