import { useEffect, useState, useCallback } from 'react';
import { router } from 'expo-router';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { typography, spacing, radius, useThemedStyles, useTheme, type ThemeColors } from '@otterly/design-system';
import { Button } from '@otterly/design-system';
import { CompletionCard } from '../../src/components/CompletionCard';
import { useSession } from '../../src/lib/session';
import { shrinkTask } from '../../src/lib/shrink';
import { createTaskWithSteps, getLatestTask, setStepDone } from '../../src/lib/tasks';
import { recordActivityToday } from '../../src/lib/activity';
import { DifficultySelector } from '../../src/features/shrink/DifficultySelector';
import { StepRow } from '../../src/features/shrink/StepRow';
import type { Difficulty, Step, Task } from '../../src/features/shrink/types';

type ScreenState =
  | { phase: 'empty' }
  | { phase: 'submitting' }
  | { phase: 'error'; message: string }
  | { phase: 'loaded'; task: Task; steps: Step[]; intro?: string };

/** Client-only id for local sub-steps; no DB row exists for these. */
function localId(parentId: string, index: number): string {
  return `${parentId}-local-${index}-${Date.now()}`;
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

export default function ShrinkTab() {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const { session, loading: sessionLoading } = useSession();
  const [taskInput, setTaskInput] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [reshrinkingId, setReshrinkingId] = useState<string | null>(null);
  const [reshrinkNotice, setReshrinkNotice] = useState<string | null>(null);
  const [screen, setScreen] = useState<ScreenState>({ phase: 'empty' });

  // Hydrate from DB on mount, but only once we have a session.
  useEffect(() => {
    if (sessionLoading || !session) return;

    let mounted = true;
    getLatestTask()
      .then((result) => {
        if (!mounted) return;
        if (result) {
          setScreen({ phase: 'loaded', task: result.task, steps: result.steps });
        }
      })
      .catch(() => {
        // Hydration failure is non-critical; user can still submit a new task.
        if (mounted) setScreen({ phase: 'empty' });
      });

    return () => {
      mounted = false;
    };
  }, [session, sessionLoading]);

  const handleSubmit = useCallback(async () => {
    const trimmed = taskInput.trim();
    if (!trimmed) return;

    setReshrinkNotice(null);
    setScreen({ phase: 'submitting' });
    try {
      const { steps, intro } = await shrinkTask(trimmed, difficulty);
      const { task, steps: savedSteps } = await createTaskWithSteps(trimmed, difficulty, steps);
      setScreen({ phase: 'loaded', task, steps: savedSteps, intro });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong.';
      setScreen({ phase: 'error', message: msg });
    }
  }, [taskInput, difficulty]);

  const handleNewTask = useCallback(() => {
    setTaskInput('');
    setDifficulty('medium');
    setReshrinkNotice(null);
    setScreen({ phase: 'empty' });
  }, []);

  const handleToggleDone = useCallback(
    (stepId: string, next: boolean) => {
      if (screen.phase !== 'loaded') return;

      // Optimistic update first
      setScreen((prev) => {
        if (prev.phase !== 'loaded') return prev;
        return {
          ...prev,
          steps: prev.steps.map((s) => (s.id === stepId ? { ...s, isDone: next } : s)),
        };
      });

      // Completing any step (even a local sub-step) counts as activity today.
      // Append-only and idempotent; failures are non-fatal (table may not exist yet).
      if (next) recordActivityToday().catch(() => {});

      // Find the step to check if it's local-only
      const step = screen.steps.find((s) => s.id === stepId);
      if (step?.isLocal) return; // Local sub-steps have no DB row

      setStepDone(stepId, next).catch(() => {
        // Roll back on failure
        setScreen((prev) => {
          if (prev.phase !== 'loaded') return prev;
          return {
            ...prev,
            steps: prev.steps.map((s) => (s.id === stepId ? { ...s, isDone: !next } : s)),
          };
        });
      });
    },
    [screen],
  );

  const handleReshrink = useCallback(
    async (parentStep: Step) => {
      if (screen.phase !== 'loaded') return;

      setReshrinkingId(parentStep.id);
      setReshrinkNotice(null);
      try {
        const { steps: subTexts } = await shrinkTask(parentStep.text, 'hard', { substep: true });

        const subSteps: Step[] = subTexts.map((text, i) => ({
          id: localId(parentStep.id, i),
          text,
          isDone: false,
          position: parentStep.position + i,
          isLocal: true,
        }));

        // Replace the parent step with its sub-steps in local state
        setScreen((prev) => {
          if (prev.phase !== 'loaded') return prev;
          const nextSteps: Step[] = [];
          prev.steps.forEach((s) => {
            if (s.id === parentStep.id) {
              nextSteps.push(...subSteps);
            } else {
              nextSteps.push(s);
            }
          });
          // Re-assign positions to keep the list coherent
          const reindexed = nextSteps.map((s, i) => ({ ...s, position: i }));
          return { ...prev, steps: reindexed };
        });
      } catch {
        // Same line the Room uses for this failure; never a silent dead tap.
        setReshrinkNotice("Couldn't shrink it further right now. Stay with the step as it is.");
      } finally {
        setReshrinkingId(null);
      }
    },
    [screen],
  );

  if (sessionLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {screen.phase === 'empty' && (
          <EmptyState
            value={taskInput}
            onChangeText={setTaskInput}
            difficulty={difficulty}
            onDifficultyChange={setDifficulty}
            onSubmit={handleSubmit}
          />
        )}

        {screen.phase === 'submitting' && (
          <View style={styles.center}>
            <ActivityIndicator color={colors.primary} style={styles.spinner} />
            <Text style={styles.loadingText}>Breaking it down...</Text>
          </View>
        )}

        {screen.phase === 'error' && (
          <ErrorState
            message={screen.message}
            onRetry={() => setScreen({ phase: 'empty' })}
          />
        )}

        {screen.phase === 'loaded' && (
          <LoadedState
            task={screen.task}
            steps={screen.steps}
            intro={screen.intro}
            reshrinkingId={reshrinkingId}
            reshrinkNotice={reshrinkNotice}
            onToggleDone={handleToggleDone}
            onReshrink={handleReshrink}
            onNewTask={handleNewTask}
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// --- Sub-screens ---

type EmptyStateProps = {
  value: string;
  onChangeText: (t: string) => void;
  difficulty: Difficulty;
  onDifficultyChange: (d: Difficulty) => void;
  onSubmit: () => void;
};

function EmptyState({ value, onChangeText, difficulty, onDifficultyChange, onSubmit }: EmptyStateProps) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.heading}>One thing at a time.</Text>
      <Text style={styles.subheading}>
        Pick the task you keep skipping. We'll break it into steps small enough to start.
      </Text>
      <TextInput
        style={styles.textInput}
        multiline
        numberOfLines={4}
        placeholder="What's one thing you've been avoiding?"
        placeholderTextColor={colors.textSubtle}
        value={value}
        onChangeText={onChangeText}
        textAlignVertical="top"
        accessibilityLabel="Task description"
      />
      <Text style={styles.sectionLabel}>How hard does this feel?</Text>
      <DifficultySelector value={difficulty} onChange={onDifficultyChange} />
      <View style={styles.submitRow}>
        <Button
          label="Shrink it"
          variant="primary"
          size="lg"
          onPress={onSubmit}
          disabled={!value.trim()}
        />
      </View>
    </View>
  );
}

type ErrorStateProps = {
  message: string;
  onRetry: () => void;
};

function ErrorState({ message, onRetry }: ErrorStateProps) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.center}>
      <Text style={styles.errorHeading}>That didn't work.</Text>
      <Text style={styles.errorMessage}>{message}</Text>
      <Button label="Try again" variant="secondary" onPress={onRetry} />
    </View>
  );
}

type LoadedStateProps = {
  task: Task;
  steps: Step[];
  intro?: string;
  reshrinkingId: string | null;
  reshrinkNotice: string | null;
  onToggleDone: (id: string, next: boolean) => void;
  onReshrink: (step: Step) => void;
  onNewTask: () => void;
};

function LoadedState({ task, steps, intro, reshrinkingId, reshrinkNotice, onToggleDone, onReshrink, onNewTask }: LoadedStateProps) {
  const styles = useThemedStyles(makeStyles);
  const doneCount = steps.filter((s) => s.isDone).length;

  return (
    <View style={styles.loadedContainer}>
      <View style={styles.taskHeader}>
        <View style={styles.taskMeta}>
          <Text style={styles.taskTitle} numberOfLines={2}>
            {task.title}
          </Text>
          <Text style={styles.difficultyBadge}>{DIFFICULTY_LABELS[task.difficulty]}</Text>
        </View>
        <Button label="Shrink another task" variant="ghost" size="sm" onPress={onNewTask} />
      </View>

      {intro != null && intro.trim().length > 0 && (
        <Text style={styles.intro}>{intro.trim()}</Text>
      )}

      <Text style={styles.progress}>
        {doneCount} of {steps.length} done
      </Text>

      {reshrinkNotice != null && <Text style={styles.notice}>{reshrinkNotice}</Text>}

      {doneCount < steps.length && (
        <Button
          label="Sit with me on this"
          variant="primary"
          onPress={() => router.push(`/room?taskId=${task.id}&from=task_button`)}
        />
      )}

      <View style={styles.stepList}>
        {steps.map((step) => (
          <StepRow
            key={step.id}
            step={step}
            onToggleDone={onToggleDone}
            onReshrink={onReshrink}
            reshrinking={reshrinkingId === step.id}
          />
        ))}
      </View>

      {doneCount === steps.length && steps.length > 0 && (
        <CompletionCard
          title="Every step done."
          body="Starting was the hard part."
          buttonLabel="Shrink another task"
          onPress={onNewTask}
        />
      )}
    </View>
  );
}

// --- Styles ---

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing['2xl'],
    paddingBottom: spacing['3xl'],
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
    gap: spacing.base,
  },
  spinner: {
    marginBottom: spacing.md,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.textMuted,
  },

  // Empty state
  emptyContainer: {
    gap: spacing.lg,
  },
  heading: {
    fontSize: typography.fontSize['3xl'],
    fontFamily: typography.fontFamily.display,
    color: colors.text,
  },
  subheading: {
    fontSize: typography.fontSize.base,
    color: colors.textMuted,
    lineHeight: typography.fontSize.base * typography.lineHeight.comfy,
  },
  textInput: {
    minHeight: 100,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.base,
    fontSize: typography.fontSize.base,
    color: colors.text,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
  },
  sectionLabel: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bodySemibold,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textMuted,
  },
  submitRow: {
    marginTop: spacing.sm,
  },

  // Error state
  errorHeading: {
    fontSize: typography.fontSize.xl,
    fontFamily: typography.fontFamily.display,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  errorMessage: {
    fontSize: typography.fontSize.sm,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.base,
  },

  // Loaded state
  loadedContainer: {
    gap: spacing.lg,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  taskMeta: {
    flex: 1,
    gap: spacing.xs,
  },
  taskTitle: {
    fontSize: typography.fontSize['2xl'],
    fontFamily: typography.fontFamily.display,
    color: colors.text,
  },
  difficultyBadge: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bodyMedium,
    color: colors.textSubtle,
    fontWeight: typography.fontWeight.medium,
  },
  intro: {
    fontSize: typography.fontSize.base,
    color: colors.textMuted,
    lineHeight: typography.fontSize.base * typography.lineHeight.comfy,
  },
  progress: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.num,
    fontVariant: ['tabular-nums'],
    color: colors.textMuted,
  },
  notice: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.body,
    color: colors.textSubtle,
  },
  stepList: {
    gap: spacing.md,
  },
});
