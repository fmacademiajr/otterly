import { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Button, colors, typography, spacing, radius } from '@otterly/design-system';
import { useSession, signOut } from '../../src/lib/session';
import { getProfile, type Profile } from '../../src/lib/profile';

// Settings tab. Self-contained, no walls. Working sign-out (routes back to
// onboarding) plus an honest placeholder for reminders.
//
// Reminders are deferred on purpose: scheduling needs a native notifications
// module (web-broken in the dev loop) AND a profiles.reminder_time column
// (migration pending Fernando's OK). Shipping a local-only picker that fires
// nothing would be a misleading surface, so this row just says "coming soon".
export default function SettingsTab() {
  const { session } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      if (!session) return;
      getProfile(session.user.id)
        .then((p) => mounted && setProfile(p))
        .catch(() => mounted && setProfile(null));
      return () => {
        mounted = false;
      };
    }, [session]),
  );

  const handleSignOut = useCallback(async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
      // Navigate out of the tab group explicitly. The Home auth gate would also
      // catch this, but only once Home is focused — without this the user is left
      // staring at a stale, signed-out Settings screen.
      router.replace('/onboarding/welcome');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Something went wrong.';
      Alert.alert('Could not sign out', msg);
      setSigningOut(false);
    }
  }, [signingOut]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Settings</Text>

      {profile && (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Signed in as</Text>
          <Text style={styles.cardValue}>{profile.display_name}</Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Daily reminder</Text>
        <Text style={styles.cardValue}>Coming soon</Text>
        <Text style={styles.cardBody}>
          A gentle nudge at a time you pick, to come back and start one small thing.
        </Text>
      </View>

      <View style={styles.signOutRow}>
        <Button
          label={signingOut ? 'Signing out...' : 'Sign out'}
          variant="secondary"
          disabled={signingOut}
          onPress={handleSignOut}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing['3xl'],
    paddingBottom: spacing['2xl'],
    gap: spacing.lg,
  },
  title: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  cardLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textSubtle,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text,
  },
  cardBody: {
    fontSize: typography.fontSize.base,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  signOutRow: {
    marginTop: spacing.md,
  },
});
