import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
  Button,
  typography,
  spacing,
  radius,
  useThemedStyles,
  type ThemeColors,
} from '@otterly/design-system';

export type CompletionCardProps = {
  title: string;
  buttonLabel: string;
  onPress: () => void;
  eyebrow?: string;
  body?: string;
};

// Shared finished-state treatment for task completion. One calm visual so the
// Home and Shrink "done" moments feel like the same product. Uses a reanimated
// entering animation (not a layout animation) so the fade plays reliably on web.
export function CompletionCard({ title, buttonLabel, onPress, eyebrow, body }: CompletionCardProps) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Animated.View entering={FadeInDown.duration(450)} style={styles.card}>
      <View style={styles.checkCircle}>
        <Text style={styles.check}>✓</Text>
      </View>
      {eyebrow != null && eyebrow.trim().length > 0 && (
        <Text style={styles.eyebrow}>{eyebrow}</Text>
      )}
      <Text style={styles.title}>{title}</Text>
      {body != null && body.trim().length > 0 && (
        <Text style={styles.body}>{body}</Text>
      )}
      <Button label={buttonLabel} variant="primary" onPress={onPress} />
    </Animated.View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    backgroundColor: colors.primarySurface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.base,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  checkCircle: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    color: colors.textOnPrimary,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    lineHeight: typography.fontSize.xl * typography.lineHeight.tight,
  },
  eyebrow: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bodyMedium,
    color: colors.textSubtle,
    fontWeight: typography.fontWeight.medium,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontFamily: typography.fontFamily.displayItalic,
    fontStyle: 'italic',
    color: colors.text,
    textAlign: 'center',
  },
  body: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.body,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: typography.fontSize.base * typography.lineHeight.comfy,
  },
});
