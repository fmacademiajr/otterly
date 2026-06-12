/**
 * A completed task is stale once the local calendar day it was completed on
 * has passed. Same-day completions still show the "You did it" card; the next
 * day, Home and Shrink open fresh instead of replaying old steps.
 *
 * Pure module: no supabase / react-native imports so bun test can load it
 * without the react-native parse error.
 */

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

export function isStaleCompleted(completedAt: string | null, now: Date = new Date()): boolean {
  if (!completedAt) return false;
  return localDateString(new Date(completedAt)) !== localDateString(now);
}
