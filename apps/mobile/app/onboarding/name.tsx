import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { Button, typography, spacing, radius, useThemedStyles, useTheme, type ThemeColors } from '@otterly/design-system';
import { ensureAnonymousSession } from '../../src/lib/session';
import { saveDisplayName, skipDisplayName, validateDisplayName } from '../../src/lib/profile';

// Onboarding step 1: capture display name and write a profile row.
// Block I throwaway test feature, now Phase 1 production.
export default function NameInput() {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validation = validateDisplayName(name);
  const canSubmit = validation.ok && !submitting;

  async function handleSubmit() {
    if (!validation.ok) return;
    setSubmitting(true);
    try {
      const session = await ensureAnonymousSession();
      await saveDisplayName(session.user.id, validation.value);
      router.replace('/');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Something went wrong.';
      Alert.alert('Cannot save right now', msg);
    } finally {
      setSubmitting(false);
    }
  }

  // Skipping still writes the profile row (with a null name) so the Home gate
  // doesn't bounce the user back here.
  async function handleSkip() {
    if (submitting) return;
    setSubmitting(true);
    try {
      const session = await ensureAnonymousSession();
      await skipDisplayName(session.user.id);
      router.replace('/');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Something went wrong.';
      Alert.alert('Cannot save right now', msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.label}>What should we call you?</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          autoFocus
          autoCapitalize="words"
          autoCorrect={false}
          maxLength={60}
          placeholder="Your name or nickname"
          placeholderTextColor={colors.textSubtle}
          style={styles.input}
          returnKeyType="done"
          onSubmitEditing={canSubmit ? handleSubmit : undefined}
        />
        {!validation.ok && name.length > 0 && (
          <Text style={styles.error}>{validation.error}</Text>
        )}
      </View>
      <View style={styles.actions}>
        <Button
          label={submitting ? 'Saving...' : 'Continue'}
          size="lg"
          disabled={!canSubmit}
          onPress={handleSubmit}
        />
        <Button
          label="Skip for now"
          variant="ghost"
          size="md"
          disabled={submitting}
          onPress={handleSkip}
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
  label: {
    fontSize: typography.fontSize.xl,
    fontFamily: typography.fontFamily.display,
    color: colors.text,
    marginBottom: spacing.base,
    marginTop: spacing['2xl'],
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    fontSize: typography.fontSize.lg,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  error: {
    color: colors.danger,
    fontSize: typography.fontSize.sm,
    marginTop: spacing.sm,
  },
  actions: {
    gap: spacing.sm,
  },
});
