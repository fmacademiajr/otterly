import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { colors, typography, spacing } from '@otterly/design-system';
import { useSession } from '../../src/lib/session';
import { getProfile, type Profile } from '../../src/lib/profile';

// Home tab. Phase 1 auth gate lives here:
//   - No session OR no profile → push to /onboarding/welcome
//   - Session + profile → show "Hi, <display_name>"
//
// Future Phase 1 polish: lift this gate into a (tabs)/_layout.tsx so
// every tab inherits the gate instead of each tab re-doing the work.
export default function HomeTab() {
  const { session, loading: sessionLoading } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    if (sessionLoading) return;
    if (!session) {
      setProfileLoading(false);
      return;
    }
    setProfileLoading(true);
    getProfile(session.user.id)
      .then((p) => {
        if (!mounted) return;
        setProfile(p);
      })
      .catch(() => {
        if (!mounted) return;
        setProfile(null);
      })
      .finally(() => {
        if (!mounted) return;
        setProfileLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [session, sessionLoading]);

  if (sessionLoading || profileLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!session || !profile) {
    return <Redirect href="/onboarding/welcome" />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Hi, {profile.display_name}</Text>
      <Text style={styles.subtitle}>
        Phase 1 home. Task Shrinker arrives in Phase 2.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing['3xl'],
  },
  greeting: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: typography.fontSize.base,
    color: colors.textMuted,
  },
});
