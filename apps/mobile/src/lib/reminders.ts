import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { REMINDER_URL, reminderBody } from './reminder-copy';
export { REMINDER_URL, reminderBody };

// Daily reminder scheduling. Native only — local notifications do not fire on
// web (react-native-web), so on web every call no-ops with scheduled:false and
// the caller still persists the preference. The actual firing is unverifiable in
// the web dev loop; it needs a device or dev build.

const ANDROID_CHANNEL_ID = 'daily-reminder';

// Preset anchor moments. ADHD design favours a predictable time over a fiddly
// picker, and presets are identical on web and native (no datetime module).
// Values are wall-clock "HH:MM:SS" to match the Postgres `time` column.
export type ReminderPreset = { key: string; label: string; time: string | null };

export const REMINDER_PRESETS: ReminderPreset[] = [
  { key: 'off', label: 'Off', time: null },
  { key: 'morning', label: 'Morning', time: '09:00:00' },
  { key: 'midday', label: 'Midday', time: '12:00:00' },
  { key: 'evening', label: 'Evening', time: '18:00:00' },
  { key: 'night', label: 'Night', time: '21:00:00' },
];

export type ApplyResult =
  | { ok: true; scheduled: boolean }
  | { ok: false; reason: 'permission' };

// Normalize a stored value ("09:00:00" or "09:00") to "HH:MM:SS" so it matches
// the preset keys for the active-chip highlight.
export function normalizeTime(value: string | null): string | null {
  if (!value) return null;
  const [h = '00', m = '00', s = '00'] = value.split(':');
  return `${h.padStart(2, '0')}:${m.padStart(2, '0')}:${s.padStart(2, '0')}`;
}

function parseHourMinute(time: string): { hour: number; minute: number } {
  const [h, m] = time.split(':');
  return { hour: Number(h), minute: Number(m) };
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  // Scheduled notifications won't display on Android without a channel.
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: 'Daily reminder',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

/**
 * Apply the reminder preference. Cancels any existing schedule first, then:
 * - reminderTime null  -> leaves reminders off (cancel only).
 * - reminderTime set   -> requests permission and schedules a daily notification.
 *
 * On web this is a no-op that returns scheduled:false so the caller still saves
 * the preference. Permission denial returns ok:false so the caller can avoid
 * persisting a time that would fire nothing.
 */
export async function applyDailyReminder(reminderTime: string | null, daysThisWeek = 0): Promise<ApplyResult> {
  if (Platform.OS === 'web') {
    return { ok: true, scheduled: false };
  }

  // Clear any previously scheduled reminder so we never stack duplicates.
  await Notifications.cancelAllScheduledNotificationsAsync();

  if (!reminderTime) {
    return { ok: true, scheduled: false };
  }

  const existing = await Notifications.getPermissionsAsync();
  let granted = existing.granted;
  if (!granted) {
    const requested = await Notifications.requestPermissionsAsync();
    granted = requested.granted;
  }
  if (!granted) {
    return { ok: false, reason: 'permission' };
  }

  await ensureAndroidChannel();

  const { hour, minute } = parseHourMinute(reminderTime);
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'One small thing',
      body: reminderBody(daysThisWeek),
      data: { url: REMINDER_URL },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: ANDROID_CHANNEL_ID,
    },
  });

  return { ok: true, scheduled: true };
}

/**
 * Re-schedule the existing reminder with fresh streak copy. Never prompts:
 * if permission is not already granted this is a no-op, so it is safe to call
 * from Home on every focus.
 */
export async function refreshDailyReminder(
  reminderTime: string | null,
  daysThisWeek: number,
): Promise<void> {
  if (Platform.OS === 'web' || !reminderTime) return;
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return;
  await applyDailyReminder(reminderTime, daysThisWeek);
}
