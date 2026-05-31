import { supabase } from './supabase';

/**
 * Local calendar date as YYYY-MM-DD, in the device's timezone.
 * We bucket activity by LOCAL date so a step finished at 1am Manila counts as
 * that day, not the previous UTC day.
 */
export function localDateString(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Records today (local date) as an active day. Idempotent: the unique
 * (user_id, activity_date) constraint plus ignoreDuplicates means repeat calls
 * are no-ops. Append-only — we never delete on uncheck, so the streak is
 * never punished by toggling a step.
 */
export async function recordActivityToday(): Promise<void> {
  const activity_date = localDateString();
  const { error } = await supabase
    .from('daily_activity')
    .upsert({ activity_date }, { onConflict: 'user_id,activity_date', ignoreDuplicates: true });
  if (error) throw error;
}

/** Returns the user's active local dates (YYYY-MM-DD), most recent first. */
export async function getActiveDates(): Promise<string[]> {
  const { data, error } = await supabase
    .from('daily_activity')
    .select('activity_date')
    .order('activity_date', { ascending: false });
  if (error) throw error;
  return (data as { activity_date: string }[]).map((r) => r.activity_date);
}
