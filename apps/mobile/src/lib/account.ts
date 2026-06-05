import { supabase } from './supabase';

// Email account flows, 6-digit code UX (no passwords, no magic-link round
// trips — decided 2026-06-05). Two distinct flows with distinct verifyOtp
// types; mixing them up fails silently, so they live behind named functions:
//
// 1. SAVE: an anonymous user attaches an email so their data survives a lost
//    phone. updateUser({email}) -> code lands in the inbox -> 'email_change'.
// 2. SIGN BACK IN: a returning user on a fresh install. signInWithOtp with
//    shouldCreateUser=false -> code -> 'email'.

export async function requestSaveEmail(email: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ email: email.trim() });
  if (error) throw error;
}

export async function confirmSaveEmail(email: string, code: string): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({
    email: email.trim(),
    token: code.trim(),
    type: 'email_change',
  });
  if (error) throw error;
}

export async function requestSignInCode(email: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
    options: { shouldCreateUser: false },
  });
  if (error) throw error;
}

export async function confirmSignInCode(email: string, code: string): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({
    email: email.trim(),
    token: code.trim(),
    type: 'email',
  });
  if (error) throw error;
}

export function validateEmail(raw: string): { ok: true; value: string } | { ok: false; error: string } {
  const value = raw.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return { ok: false, error: 'That email looks off. Check it and try again.' };
  }
  return { ok: true, value };
}
