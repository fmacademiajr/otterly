import { useState, useCallback } from 'react';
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
import { router } from 'expo-router';
import { Button, typography, spacing, radius, useThemedStyles, useTheme, type ThemeColors } from '@otterly/design-system';
import { ensureAnonymousSession } from '../../src/lib/session';
import { shrinkTask } from '../../src/lib/shrink';
import { createTaskWithSteps } from '../../src/lib/tasks';

// Onboarding activation step (PRD 5.1): shrink one real task in real time, before
// asking for a name. This is the "aha" — the user sees their own avoided task
// broken into startable steps within ~60 seconds. Difficulty is fixed to medium
// and no timers / re-shrink here; that lives on the full Shrink tab. The created
// task persists, so it greets them on Home after onboarding.
//
// Copy passed fernando-copy + fernando-adhd-ph-filter 2026-05-31.

type ScreenState =
  | { phase: 'input' }
  | { phase: 'submitting' }
  | { phase: 'error'; message: string }
  | { phase: 'proof'; steps: string[] };

export default function FirstShrink() {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const [taskInput, setTaskInput] = useState('');
  const [screen, setScreen] = useState<ScreenState>({ phase: 'input' });

  const handleShrink = useCallback(async () => {
    const trimmed = taskInput.trim();
    if (!trimmed) return;

    setScreen({ phase: 'submitting' });
    try {
      // Defensive: welcome.tsx already created the session, but make sure one
      // exists so the RLS-default user_id on the insert resolves.
      await ensureAnonymousSession();
      const { steps } = await shrinkTask(trimmed, 'medium');
      await createTaskWithSteps(trimmed, 'medium', steps);
      setScreen({ phase: 'proof', steps });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong.';
      setScreen({ phase: 'error', message: msg });
    }
  }, [taskInput]);

  const handleContinue = useCallback(() => {
    router.replace('/onboarding/name');
  }, []);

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
        {screen.phase === 'input' && (
          <View style={styles.inputGroup}>
            <Text style={styles.heading}>What's one thing you've been avoiding?</Text>
            <Text style={styles.subheading}>
              Pick the task you keep skipping. We'll break it into steps small enough
              to start right now.
            </Text>
            <TextInput
              style={styles.textInput}
              multiline
              numberOfLines={4}
              placeholder="e.g. reply to that email I've been dreading"
              placeholderTextColor={colors.textSubtle}
              value={taskInput}
              onChangeText={setTaskInput}
              textAlignVertical="top"
              autoFocus
              accessibilityLabel="Task description"
            />
            <Button
              label="Shrink it"
              variant="primary"
              size="lg"
              onPress={handleShrink}
              disabled={!taskInput.trim()}
            />
          </View>
        )}

        {screen.phase === 'submitting' && (
          <View style={styles.center}>
            <ActivityIndicator color={colors.primary} style={styles.spinner} />
            <Text style={styles.loadingText}>Breaking it down...</Text>
          </View>
        )}

        {screen.phase === 'error' && (
          <View style={styles.center}>
            <Text style={styles.errorHeading}>That didn't work.</Text>
            <Text style={styles.errorMessage}>{screen.message}</Text>
            <Button
              label="Try again"
              variant="secondary"
              onPress={() => setScreen({ phase: 'input' })}
            />
          </View>
        )}

        {screen.phase === 'proof' && (
          <View style={styles.proofGroup}>
            <Text style={styles.heading}>See? Small enough to start.</Text>
            <Text style={styles.subheading}>
              That's the whole thing, one small step at a time.
            </Text>
            <View style={styles.stepList}>
              {screen.steps.map((text, i) => (
                <View key={i} style={styles.stepRow}>
                  <Text style={styles.stepNumber}>{i + 1}</Text>
                  <Text style={styles.stepText}>{text}</Text>
                </View>
              ))}
            </View>
            <Button label="Continue" variant="primary" size="lg" onPress={handleContinue} />
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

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

  // Input state
  inputGroup: {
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

  // Proof state
  proofGroup: {
    gap: spacing.lg,
  },
  stepList: {
    gap: spacing.md,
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
  stepNumber: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.numSemibold,
    fontVariant: ['tabular-nums'],
    color: colors.primary,
    minWidth: 20,
  },
  stepText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text,
    lineHeight: typography.fontSize.base * typography.lineHeight.snug,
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
});
