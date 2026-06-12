import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import { router, Stack } from 'expo-router';
import {
  Button,
  typography,
  spacing,
  radius,
  useTheme,
  useThemedStyles,
  type ThemeColors,
} from '@otterly/design-system';
import { requestSignInCode, confirmSignInCode, validateEmail } from '../src/lib/account';

// Returning-user sign-in: email -> 6-digit code -> home. shouldCreateUser is
// false upstream, so an unknown email errors instead of silently creating an
// empty account.
export default function SignIn() {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [notFound, setNotFound] = useState(false);

  async function handleSendCode() {
    const v = validateEmail(email);
    if (!v.ok) {
      Alert.alert('Check the email', v.error);
      return;
    }
    setNotFound(false);
    setBusy(true);
    try {
      await requestSignInCode(v.value);
      setEmail(v.value);
      setStep('code');
    } catch {
      setNotFound(true);
    } finally {
      setBusy(false);
    }
  }

  async function handleVerify() {
    if (code.trim().length < 6) return;
    setBusy(true);
    try {
      await confirmSignInCode(email, code);
      router.replace('/');
    } catch {
      Alert.alert('That code did not match', 'Check it, or send a fresh one.');
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Sign in' }} />
      <View>
        <Text style={styles.heading}>Welcome back</Text>
        {step === 'email' ? (
          <>
            <Text style={styles.sub}>We send a code to your email. No password.</Text>
            <TextInput
              value={email}
              onChangeText={(t) => { setEmail(t); setNotFound(false); }}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              inputMode="email"
              placeholder="you@example.com"
              placeholderTextColor={colors.textSubtle}
              style={styles.input}
              returnKeyType="send"
              onSubmitEditing={handleSendCode}
            />
            {notFound && (
              <Text style={styles.notFound}>
                No account with that email. Check the spelling, or start fresh below.
              </Text>
            )}
          </>
        ) : (
          <>
            <Text style={styles.sub}>Enter the code we sent to {email}.</Text>
            <TextInput
              value={code}
              onChangeText={setCode}
              autoFocus
              keyboardType="number-pad"
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit code"
              placeholderTextColor={colors.textSubtle}
              style={styles.input}
              returnKeyType="done"
              onSubmitEditing={handleVerify}
            />
          </>
        )}
      </View>
      <View style={styles.actions}>
        {step === 'email' ? (
          <>
            <Button
              label={busy ? 'Sending...' : 'Send code'}
              size="lg"
              disabled={busy || email.trim().length < 3}
              onPress={handleSendCode}
            />
            {notFound && (
              <Button
                label="Start fresh"
                variant="ghost"
                size="md"
                disabled={busy}
                onPress={() => router.replace('/onboarding/welcome')}
              />
            )}
          </>
        ) : (
          <>
            <Button
              label={busy ? 'Checking...' : 'Sign in'}
              size="lg"
              disabled={busy || code.trim().length < 6}
              onPress={handleVerify}
            />
            <Button
              label="Send a new code"
              variant="ghost"
              size="md"
              disabled={busy}
              onPress={() => {
                setCode('');
                setStep('email');
              }}
            />
          </>
        )}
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
  heading: {
    fontSize: typography.fontSize.xl,
    fontFamily: typography.fontFamily.display,
    color: colors.text,
    marginBottom: spacing.base,
    marginTop: spacing['2xl'],
  },
  sub: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.body,
    color: colors.textMuted,
    marginBottom: spacing.base,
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
  notFound: {
    fontSize: typography.fontSize.sm,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
  actions: {
    gap: spacing.sm,
  },
});
