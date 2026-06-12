import { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { Button, typography, spacing, useThemedStyles, type ThemeColors } from '@otterly/design-system';
import { ensureAnonymousSession } from '../../src/lib/session';

// Onboarding step 0. Copy passed fernando-copy + fernando-adhd-ph-filter
// 2026-05-31. Subtitle re-passed the filter 2026-06-12 (feature-name coherence).
//
// "Get started" creates the anon session up front, then hands off to the
// first-shrink activation screen (PRD 5.1). Naming comes after the aha.
export default function Welcome() {
  const styles = useThemedStyles(makeStyles);
  const [submitting, setSubmitting] = useState(false);

  async function handleStart() {
    if (submitting) return;
    setSubmitting(true);
    try {
      await ensureAnonymousSession();
      router.replace('/onboarding/firstshrink');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Something went wrong.';
      Alert.alert('Cannot start right now', msg);
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome to Otterly</Text>
        <Text style={styles.subtitle}>
          Company for the moment you can't start.
        </Text>
      </View>
      <View style={styles.actions}>
        <Button
          label={submitting ? 'Starting...' : 'Get started'}
          size="lg"
          disabled={submitting}
          onPress={handleStart}
        />
        <Button
          label="Been here before? Sign in"
          variant="ghost"
          size="md"
          disabled={submitting}
          onPress={() => router.push('/signin')}
        />
      </View>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing['2xl'],
    justifyContent: 'space-between',
  },
  actions: {
    gap: spacing.sm,
  },
  header: {
    marginTop: spacing['3xl'],
  },
  title: {
    fontSize: typography.fontSize['3xl'],
    fontFamily: typography.fontFamily.display,
    color: colors.text,
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.body,
    color: colors.textMuted,
    lineHeight: typography.fontSize.lg * typography.lineHeight.relaxed,
  },
});
