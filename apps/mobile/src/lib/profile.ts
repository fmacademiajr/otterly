import { supabase } from './supabase';

export type Profile = {
  id: string;
  display_name: string;
  created_at: string;
  updated_at: string;
};

// Trim and validate a display name. Mirrors the SQL check constraint.
export function validateDisplayName(raw: string): { ok: true; value: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: 'Please tell me what to call you.' };
  }
  if (trimmed.length > 50) {
    return { ok: false, error: 'Keep it under 50 characters.' };
  }
  return { ok: true, value: trimmed };
}

// Upsert the current user's profile row. RLS ensures the user can only write their own.
export async function saveDisplayName(userId: string, displayName: string): Promise<Profile> {
  const validation = validateDisplayName(displayName);
  if (!validation.ok) {
    throw new Error(validation.error);
  }
  const { data, error } = await supabase
    .from('profiles')
    .upsert(
      { id: userId, display_name: validation.value },
      { onConflict: 'id' },
    )
    .select()
    .single();
  if (error) throw error;
  return data as Profile;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return (data as Profile | null) ?? null;
}
