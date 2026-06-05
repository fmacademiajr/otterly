import { supabase } from './supabase';
import { validateDisplayName } from './profile-validators';

export { validateDisplayName };

export type Profile = {
  id: string;
  // Null when the user skipped the onboarding name step.
  display_name: string | null;
  // Local time-of-day for the daily reminder ("HH:MM:SS"), or null when off.
  reminder_time: string | null;
  created_at: string;
  updated_at: string;
};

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

// Create the profile row without a name (user tapped Skip on the name screen).
// The profile must exist either way: the Home gate routes session-without-profile
// back to the name screen, so skipping has to write the row.
export async function skipDisplayName(userId: string): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .upsert({ id: userId, display_name: null }, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;
  return data as Profile;
}

// Set (or clear, with null) the daily reminder time. Uses update, not upsert,
// so it can never accidentally insert a half-formed row.
export async function saveReminderTime(
  userId: string,
  reminderTime: string | null,
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update({ reminder_time: reminderTime })
    .eq('id', userId)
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
