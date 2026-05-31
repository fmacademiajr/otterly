import { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { Button, colors, typography, spacing } from '@otterly/design-system';
import { ensureAnonymousSession } from '../../src/lib/session';

// Onboarding step 0. Placeholder copy — real strings go through
// fernando-copy + fernando-adhd-ph-filter in a later pass.
//
// "Get started" creates the anon session up front, then hands off to the
// first-shrink activation screen (PRD 5.1). Naming comes after the aha.
export default function Welcome() {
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
          A body-double for the moment you cannot start.
        </Text>
      </View>
      <Button
        label={submitting ? 'Starting...' : 'Get started'}
        size="lg"
        disabled={submitting}
        onPress={handleStart}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing['2xl'],
    justifyContent: 'space-between',
  },
  header: {
    marginTop: spacing['3xl'],
  },
  title: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.regular,
    color: colors.textMuted,
    lineHeight: typography.fontSize.lg * typography.lineHeight.relaxed,
  },
});
