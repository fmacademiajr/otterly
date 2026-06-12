// Where a tapped reminder lands. The room loads the latest task itself and
// falls back to taskless company, so this one route covers both cases.
export const REMINDER_URL = '/room?from=reminder_link';

/**
 * Notification body. Streak-aware when there is something true to say; the
 * nudge that references real progress is the nudge that lands.
 * Copy passed fernando-copy + fernando-adhd-ph-filter 2026-06-12.
 */
export function reminderBody(daysThisWeek: number): string {
  const days = Math.min(7, Math.floor(daysThisWeek));
  if (days < 1) return "Open Otterly and start the task you've been avoiding.";
  return `You showed up ${days} of 7 days this week. One small thing today counts too.`;
}
