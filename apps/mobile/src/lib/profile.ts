import { supabase } from './supabase';
import { validateDisplayName } from './profile-validators';

export { validateDisplayName };

export type Profile = {
  id: string;
  display_name: string;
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

// Set (or clear, with null) the daily reminder time. Uses update, not upsert:
// the profile always exists by the time the user reaches Settings, and an upsert
// could try to insert a row with no display_name (NOT NULL) and fail.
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
