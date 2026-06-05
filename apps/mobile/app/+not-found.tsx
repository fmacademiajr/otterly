import { Link, Stack } from 'expo-router';
import { Text, View, StyleSheet } from 'react-native';
import { typography, spacing, useThemedStyles, type ThemeColors } from '@otterly/design-system';

export default function NotFoundScreen() {
  const styles = useThemedStyles(makeStyles);
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View style={styles.container}>
        <Text style={styles.title}>There's nothing here.</Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Back to Home</Text>
        </Link>
      </View>
    </>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontFamily: typography.fontFamily.display,
    color: colors.text,
  },
  link: {
    marginTop: spacing.base,
    paddingVertical: spacing.md,
  },
  linkText: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.bodySemibold,
    color: colors.primary,
  },
});
