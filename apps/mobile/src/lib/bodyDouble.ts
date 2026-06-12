import { supabase } from './supabase';

// Sit-With-Me Room session lifecycle + greeting.
// Two distinct event sets (design doc 2026-06-05), do not conflate:
// - LIVENESS (last_event_at): keeps the session from being closed as abandoned.
// - SCORING (scoring_events[]): intentional actions only (check-in answer,
//   step toggle, done). These feed the "active-at-10" metric.

export type EnteredFrom = 'task_button' | 'home_card' | 'reminder_link';

export type BodyDoubleSession = {
  id: string;
  taskId: string | null;
  startedAt: string;
};

// Shown when the LLM greeting fails or takes longer than GREET_TIMEOUT_MS.
// Copy passed fernando-copy + fernando-adhd-ph-filter 2026-06-05.
export const CANNED_GREETING = "Here with you. Start anywhere small.";

export const GREET_TIMEOUT_MS = 4500;

// A session with no liveness for this long gets lazily closed as abandoned.
const ABANDON_AFTER_MS = 30 * 60 * 1000;

// Close any of the user's stale open sessions (lazy abandonment closure).
// Called on app start and before opening a new session. No cron needed.
export async function closeStaleSessions(): Promise<void> {
  const cutoff = new Date(Date.now() - ABANDON_AFTER_MS).toISOString();
  // RLS scopes this to the current user's rows.
  await supabase
    .from('body_double_sessions')
    .update({ status: 'abandoned', ended_at: new Date().toISOString() })
    .is('ended_at', null)
    .lt('last_event_at', cutoff);
}

/** The user's open (non-stale) session, if any. Call after closeStaleSessions. */
export async function getOpenSession(): Promise<BodyDoubleSession | null> {
  const { data, error } = await supabase
    .from('body_double_sessions')
    .select('id, task_id, started_at')
    .is('ended_at', null)
    .order('started_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return { id: data.id, taskId: data.task_id, startedAt: data.started_at };
}

// Single open session: close-before-insert, then create.
export async function startSession(
  taskId: string | null,
  enteredFrom: EnteredFrom,
): Promise<BodyDoubleSession> {
  // Close anything still open (stale or not) — entering a new room supersedes it.
  await supabase
    .from('body_double_sessions')
    .update({ status: 'abandoned', ended_at: new Date().toISOString() })
    .is('ended_at', null);

  const { data, error } = await supabase
    .from('body_double_sessions')
    .insert({ task_id: taskId, entered_from: enteredFrom })
    .select('id, task_id, started_at')
    .single();
  if (error) throw error;
  return { id: data.id, taskId: data.task_id, startedAt: data.started_at };
}

// Liveness ping (app foreground, re-enter). Never counts toward the metric.
export async function touchSession(sessionId: string): Promise<void> {
  await supabase
    .from('body_double_sessions')
    .update({ last_event_at: new Date().toISOString() })
    .eq('id', sessionId)
    .is('ended_at', null);
}

// Scoring event: check-in answer, step toggle, done. Appends a timestamp and
// refreshes liveness in one round trip (read-modify-write is fine at n=1 user).
export async function recordScoringEvent(
  sessionId: string,
  checkinResponse?: 'yes' | 'stuck',
): Promise<void> {
  const now = new Date().toISOString();
  const { data } = await supabase
    .from('body_double_sessions')
    .select('scoring_events')
    .eq('id', sessionId)
    .maybeSingle();
  const events: string[] = Array.isArray(data?.scoring_events)
    ? data.scoring_events
    : [];
  await supabase
    .from('body_double_sessions')
    .update({
      scoring_events: [...events, now],
      last_event_at: now,
      ...(checkinResponse ? { checkin_response: checkinResponse } : {}),
    })
    .eq('id', sessionId)
    .is('ended_at', null);
}

export async function endSession(
  sessionId: string,
  outcome: 'done' | 'abandoned',
): Promise<void> {
  const now = new Date().toISOString();
  if (outcome === 'done') {
    // Done IS a scoring event. Append it here, in the same update that closes
    // the session — a separate recordScoringEvent call races the close and the
    // ended_at-null guard drops whichever lands second.
    const { data } = await supabase
      .from('body_double_sessions')
      .select('scoring_events')
      .eq('id', sessionId)
      .maybeSingle();
    const events: string[] = Array.isArray(data?.scoring_events)
      ? data.scoring_events
      : [];
    await supabase
      .from('body_double_sessions')
      .update({
        status: 'done',
        ended_at: now,
        completed: true,
        last_event_at: now,
        scoring_events: [...events, now],
      })
      .eq('id', sessionId)
      .is('ended_at', null);
    return;
  }
  await supabase
    .from('body_double_sessions')
    .update({ status: 'abandoned', ended_at: now })
    .eq('id', sessionId)
    .is('ended_at', null);
}

// One warm greeting line from the companion. Resolves with the canned line on
// timeout or any failure — a greet problem must never block the room.
export async function fetchGreeting(
  task: string,
  step: string | null,
  name: string | null,
): Promise<string> {
  const timeout = new Promise<string>((resolve) =>
    setTimeout(() => resolve(CANNED_GREETING), GREET_TIMEOUT_MS),
  );
  const call = (async () => {
    try {
      const { data, error } = await supabase.functions.invoke('body-double', {
        body: { task, step: step ?? undefined, name: name ?? undefined },
      });
      if (error || typeof data?.greeting !== 'string' || !data.greeting.trim()) {
        return CANNED_GREETING;
      }
      return data.greeting.trim();
    } catch {
      return CANNED_GREETING;
    }
  })();
  return Promise.race([call, timeout]);
}
