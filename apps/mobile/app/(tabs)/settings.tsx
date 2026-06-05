import { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, TextInput } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Button, typography, spacing, radius, useTheme, useThemedStyles, type ThemeColors } from '@otterly/design-system';
import { useSession, signOut } from '../../src/lib/session';
import { supabase } from '../../src/lib/supabase';
import { requestSaveEmail, confirmSaveEmail, validateEmail } from '../../src/lib/account';
import { getProfile, saveReminderTime, type Profile } from '../../src/lib/profile';
import { REMINDER_PRESETS, applyDailyReminder, normalizeTime } from '../../src/lib/reminders';

// Settings tab. Working sign-out (routes back to onboarding) and a daily-reminder
// picker backed by profiles.reminder_time.
//
// Reminders use preset anchor moments instead of a free time picker: identical on
// web and native (no datetime module), and a predictable time fits ADHD use better
// than a fiddly dial. Scheduling is native-only — on web the preference still saves
// but nothing fires (local notifications don't work in react-native-web).
export default function SettingsTab() {
  const styles = useThemedStyles(makeStyles);
  const { session } = useSession();
  const { scheme, setScheme, colors: themeColors } = useTheme();
  const inputPlaceholder = themeColors.textSubtle;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [savingKey, setSavingKey] = useState<string | null>(null);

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

  const activeTime = normalizeTime(profile?.reminder_time ?? null);

  const handleSelectPreset = useCallback(
    async (time: string | null, key: string) => {
      if (!session || savingKey) return;
      setSavingKey(key);
      try {
        // Schedule (or cancel) first. Only persist if it actually took, so a
        // permission denial never leaves a saved time that fires nothing.
        const result = await applyDailyReminder(time);
        if (!result.ok) {
          Alert.alert(
            'Notifications are off',
            'Turn on notifications for Otterly in your system settings to get reminders.',
          );
          return;
        }
        const updated = await saveReminderTime(session.user.id, time);
        setProfile(updated);
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Something went wrong.';
        Alert.alert('Could not save reminder', msg);
      } finally {
        setSavingKey(null);
      }
    },
    [session, savingKey],
  );

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Apple 5.1.1(v): in-app account deletion. Inline two-step confirm because
  // RN-web's Alert.alert cannot show multi-button dialogs, and a visible,
  // calm confirm with an easy cancel is the better pattern here anyway.
  const handleDeleteAccount = useCallback(async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      const { error } = await supabase.functions.invoke('delete-account', { body: {} });
      if (error) throw new Error('Could not delete the account. Try again.');
      await signOut().catch(() => {});
      router.replace('/onboarding/welcome');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Something went wrong.';
      Alert.alert('Could not delete the account', msg);
      setDeleting(false);
      setConfirmingDelete(false);
    }
  }, [deleting]);

  // "Save your account": anonymous user attaches an email (code-confirmed) so
  // their data survives a lost phone. Saved email comes from the live session.
  const userEmail = session?.user?.email || null;
  const [accountStep, setAccountStep] = useState<'idle' | 'email' | 'code'>('idle');
  const [accountEmail, setAccountEmail] = useState('');
  const [accountCode, setAccountCode] = useState('');
  const [accountBusy, setAccountBusy] = useState(false);
  const [justSavedEmail, setJustSavedEmail] = useState<string | null>(null);

  const handleSendSaveCode = useCallback(async () => {
    const v = validateEmail(accountEmail);
    if (!v.ok) {
      Alert.alert('Check the email', v.error);
      return;
    }
    setAccountBusy(true);
    try {
      await requestSaveEmail(v.value);
      setAccountEmail(v.value);
      setAccountStep('code');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Something went wrong.';
      Alert.alert('Could not send the code', msg);
    } finally {
      setAccountBusy(false);
    }
  }, [accountEmail]);

  const handleConfirmSaveCode = useCallback(async () => {
    if (accountCode.trim().length < 6) return;
    setAccountBusy(true);
    try {
      await confirmSaveEmail(accountEmail, accountCode);
      setJustSavedEmail(accountEmail);
      setAccountStep('idle');
      setAccountCode('');
    } catch {
      Alert.alert('That code did not match', 'Check it, or send a fresh one.');
    } finally {
      setAccountBusy(false);
    }
  }, [accountEmail, accountCode]);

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

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Your account</Text>
        {userEmail || justSavedEmail ? (
          <Text style={styles.cardBody}>Saved as {userEmail || justSavedEmail}.</Text>
        ) : accountStep === 'idle' ? (
          <>
            <Text style={styles.cardBody}>
              Add your email so your tasks survive a lost phone.
            </Text>
            <View style={styles.chipRow}>
              <Button label="Add email" variant="secondary" size="sm" onPress={() => setAccountStep('email')} />
            </View>
          </>
        ) : accountStep === 'email' ? (
          <>
            <TextInput
              value={accountEmail}
              onChangeText={setAccountEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              inputMode="email"
              placeholder="you@example.com"
              placeholderTextColor={inputPlaceholder}
              style={styles.accountInput}
            />
            <View style={styles.chipRow}>
              <Button
                label={accountBusy ? 'Sending...' : 'Send code'}
                variant="secondary"
                size="sm"
                disabled={accountBusy || accountEmail.trim().length < 3}
                onPress={handleSendSaveCode}
              />
              <Button label="Cancel" variant="ghost" size="sm" disabled={accountBusy} onPress={() => setAccountStep('idle')} />
            </View>
          </>
        ) : (
          <>
            <Text style={styles.cardBody}>We sent a code to {accountEmail}.</Text>
            <TextInput
              value={accountCode}
              onChangeText={setAccountCode}
              keyboardType="number-pad"
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit code"
              placeholderTextColor={inputPlaceholder}
              style={styles.accountInput}
            />
            <View style={styles.chipRow}>
              <Button
                label={accountBusy ? 'Saving...' : 'Save'}
                variant="secondary"
                size="sm"
                disabled={accountBusy || accountCode.trim().length < 6}
                onPress={handleConfirmSaveCode}
              />
              <Button label="Cancel" variant="ghost" size="sm" disabled={accountBusy} onPress={() => setAccountStep('idle')} />
            </View>
          </>
        )}
      </View>

      {profile?.display_name && (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Signed in as</Text>
          <Text style={styles.cardValue}>{profile.display_name}</Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Daily reminder</Text>
        <Text style={styles.cardBody}>
          A gentle nudge to come back and start one small thing. Pick a time, or
          turn it off.
        </Text>
        <View style={styles.chipRow}>
          {REMINDER_PRESETS.map((preset) => {
            const active = preset.time === activeTime;
            const saving = savingKey === preset.key;
            return (
              <Pressable
                key={preset.key}
                onPress={() => handleSelectPreset(preset.time, preset.key)}
                disabled={savingKey !== null}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {saving ? '...' : preset.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Appearance</Text>
        <Text style={styles.cardBody}>Choose how Otterly looks.</Text>
        <View style={styles.chipRow}>
          {(['light', 'dark'] as const).map((s) => {
            const active = scheme === s;
            return (
              <Pressable
                key={s}
                onPress={() => setScheme(s)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {s === 'light' ? 'Light' : 'Dark'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.signOutRow}>
        <Button
          label={signingOut ? 'Signing out...' : 'Sign out'}
          variant="secondary"
          disabled={signingOut}
          onPress={handleSignOut}
        />
      </View>

      <View style={styles.dangerCard}>
        <Text style={styles.cardLabel}>Delete account</Text>
        {!confirmingDelete ? (
          <>
            <Text style={styles.cardBody}>
              Erases your account and everything in it.
            </Text>
            <View style={styles.chipRow}>
              <Button
                label="Delete my account"
                variant="ghost"
                size="sm"
                onPress={() => setConfirmingDelete(true)}
              />
            </View>
          </>
        ) : (
          <>
            <Text style={styles.cardBody}>
              This erases your account, tasks, and history. There is no undo.
            </Text>
            <View style={styles.chipRow}>
              <Button
                label="Cancel"
                variant="secondary"
                size="sm"
                disabled={deleting}
                onPress={() => setConfirmingDelete(false)}
              />
              <Button
                label={deleting ? 'Deleting...' : 'Delete'}
                variant="ghost"
                size="sm"
                disabled={deleting}
                onPress={handleDeleteAccount}
              />
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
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
    fontFamily: typography.fontFamily.display,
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
    fontFamily: typography.fontFamily.bodySemibold,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textSubtle,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardValue: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.bodySemibold,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text,
  },
  cardBody: {
    fontSize: typography.fontSize.base,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bodySemibold,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text,
  },
  chipTextActive: {
    color: colors.textOnPrimary,
  },
  accountInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text,
    backgroundColor: colors.surfaceMuted,
    marginTop: spacing.sm,
  },
  dangerCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  signOutRow: {
    marginTop: spacing.md,
  },
});
