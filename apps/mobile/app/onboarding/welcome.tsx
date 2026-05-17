import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Button, colors, typography, spacing } from '@otterly/design-system';

// Onboarding step 0. Placeholder copy — real strings go through
// fernando-copy + fernando-adhd-ph-filter in a later pass.
export default function Welcome() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome to Otterly</Text>
        <Text style={styles.subtitle}>
          A body-double for the moment you cannot start.
        </Text>
      </View>
      <Button
        label="Get started"
        size="lg"
        onPress={() => router.push('/onboarding/name')}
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
