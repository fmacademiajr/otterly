# Review Fixes Implementation Plan (2026-06-12)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement all actionable findings from the 2026-06-12 three-dimension app review: funnel-protecting error handling, retention trigger work, flow fixes, copy coherence, and design-system cleanup.

**Architecture:** All changes live in `apps/mobile` and `packages/design-system`. No backend/migration changes. Pure logic gets unit tests (bun test); screens are verified by typecheck plus a final web smoke pass on localhost:8081.

**Tech Stack:** Expo Router 6 / React Native 0.81, Supabase JS, expo-notifications, bun workspaces.

**Out of scope (deliberate):** voice input, server push lifecycle, free-tier rate caps (deferred to pre-launch per store-readiness memory), crisis detection (gated on PH legal review O1), Taglish localization (later PRD milestone).

**Conventions for every task:**
- Run typecheck from `apps/mobile`: `bun run typecheck` (alias for `tsc --noEmit`). Must pass before each commit.
- Tests: `cd apps/mobile && bun test src/` runs all `*.test.ts`.
- All user-facing strings in this plan have passed fernando-copy + fernando-adhd-ph-filter on 2026-06-12. Use them VERBATIM. Do not improvise copy.
- Commit messages: short imperative, no scope prefix beyond what git log shows (`Friendly shrink errors + 20s timeout`), and end the body with `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.

---

### Task 1: Friendly shrink errors + 20s timeout

The aha moment must never show `shrink-task failed: Edge Function returned a non-2xx status code`. Both `firstshrink.tsx:51` and `shrink.tsx:82` render `err.message` raw, so the fix is to make `shrinkTask` throw only human messages.

**Files:**
- Modify: `apps/mobile/src/lib/shrink.ts`
- Test: `apps/mobile/src/lib/shrink-messages.test.ts` (new)

- [ ] **Step 1: Write the failing test**

Create `apps/mobile/src/lib/shrink-messages.test.ts`:

```ts
import { describe, expect, test } from 'bun:test';
import { SHRINK_BUSY_MESSAGE, SHRINK_TIMEOUT_MESSAGE, SHRINK_TIMEOUT_MS, withTimeout } from './shrink';

describe('shrink user messages', () => {
  test('messages are human, not technical', () => {
    expect(SHRINK_BUSY_MESSAGE).not.toMatch(/edge function|non-2xx|shrink-task/i);
    expect(SHRINK_TIMEOUT_MESSAGE).not.toMatch(/edge function|non-2xx|shrink-task/i);
  });

  test('timeout constant is 20s', () => {
    expect(SHRINK_TIMEOUT_MS).toBe(20_000);
  });
});

describe('withTimeout', () => {
  test('resolves when the promise wins', async () => {
    const result = await withTimeout(Promise.resolve('ok'), 1000, 'late');
    expect(result).toBe('ok');
  });

  test('rejects with the timeout message when the timer wins', async () => {
    const slow = new Promise<string>((resolve) => setTimeout(() => resolve('slow'), 200));
    await expect(withTimeout(slow, 10, 'late')).rejects.toThrow('late');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd apps/mobile && bun test src/lib/shrink-messages.test.ts`
Expected: FAIL (exports do not exist yet).

- [ ] **Step 3: Implement in shrink.ts**

Replace the body of `apps/mobile/src/lib/shrink.ts` with:

```ts
import { supabase } from './supabase';
import type { Difficulty } from '../features/shrink/types';

export type ShrinkResult = {
  steps: string[];
  /** Short warm framing line, present only for charged/hard tasks. Empty otherwise. */
  intro: string;
};

type ShrinkOptions = {
  /** True when re-shrinking a single step into finer sub-steps (no intro). */
  substep?: boolean;
};

// User-facing failure copy. The aha moment must never surface a technical
// string; callers render err.message directly.
// Copy passed fernando-copy + fernando-adhd-ph-filter 2026-06-12.
export const SHRINK_BUSY_MESSAGE =
  'Otterly is busy right now. Wait a few seconds and try again.';
export const SHRINK_TIMEOUT_MESSAGE =
  'This is taking longer than usual. Your task is still here. Try again.';

export const SHRINK_TIMEOUT_MS = 20_000;

/** Rejects with `message` if `promise` does not settle within `ms`. */
export function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer!)) as Promise<T>;
}

/**
 * Calls the `shrink-task` edge function and returns the step texts plus an
 * optional intro line. Every failure path throws an Error whose message is
 * safe to show the user; technical detail goes to console.warn only.
 */
export async function shrinkTask(
  task: string,
  difficulty: Difficulty,
  opts: ShrinkOptions = {},
): Promise<ShrinkResult> {
  let data: unknown;
  let error: { message: string } | null;
  try {
    ({ data, error } = await withTimeout(
      supabase.functions.invoke('shrink-task', {
        body: { task, difficulty, mode: opts.substep ? 'substep' : 'task' },
      }),
      SHRINK_TIMEOUT_MS,
      SHRINK_TIMEOUT_MESSAGE,
    ));
  } catch (err) {
    if (err instanceof Error && err.message === SHRINK_TIMEOUT_MESSAGE) throw err;
    console.warn('shrink-task invoke failed:', err);
    throw new Error(SHRINK_BUSY_MESSAGE);
  }

  if (error) {
    console.warn('shrink-task failed:', error.message);
    throw new Error(SHRINK_BUSY_MESSAGE);
  }

  if (data == null) {
    console.warn('shrink-task returned no data');
    throw new Error(SHRINK_BUSY_MESSAGE);
  }

  const record = data as Record<string, unknown>;
  const steps: unknown = record.steps;

  if (
    !Array.isArray(steps) ||
    !steps.every((s: unknown): s is string => typeof s === 'string')
  ) {
    console.warn('shrink-task response missing a valid steps array');
    throw new Error(SHRINK_BUSY_MESSAGE);
  }

  const intro = typeof record.intro === 'string' ? record.intro : '';

  return { steps, intro };
}
```

- [ ] **Step 4: Run tests and typecheck**

Run: `cd apps/mobile && bun test src/lib/shrink-messages.test.ts && bun run typecheck`
Expected: PASS, no type errors. (`firstshrink.tsx` and `shrink.tsx` need no edits — they already render `err.message`, which is now always human.)

- [ ] **Step 5: Commit**

```bash
git add apps/mobile/src/lib/shrink.ts apps/mobile/src/lib/shrink-messages.test.ts
git commit -m "Friendly shrink errors + 20s timeout

The onboarding aha moment showed raw edge-function errors on Gemini
429s. shrinkTask now throws only human copy and races a 20s timeout.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 2: Re-shrink failure is no longer a silent dead tap

**Files:**
- Modify: `apps/mobile/app/(tabs)/shrink.tsx`

- [ ] **Step 1: Add a notice state and render it**

In `ShrinkTab` (after the `reshrinkingId` state at line 47), add:

```tsx
const [reshrinkNotice, setReshrinkNotice] = useState<string | null>(null);
```

In `handleReshrink`, set `setReshrinkNotice(null);` right after `setReshrinkingId(parentStep.id);`, and replace the catch block:

```tsx
      } catch (err) {
        // Same line the Room uses for this failure; never a silent dead tap.
        setReshrinkNotice("Couldn't shrink it further right now. Stay with the step as it is.");
      } finally {
```

Clear it in `handleNewTask` (add `setReshrinkNotice(null);`) and in `handleSubmit` (add `setReshrinkNotice(null);` before `setScreen({ phase: 'submitting' })`).

Pass it into `LoadedState`: add `reshrinkNotice: string | null` to `LoadedStateProps`, pass `reshrinkNotice={reshrinkNotice}` at the call site, and render it in `LoadedState` directly under the `<Text style={styles.progress}>` block:

```tsx
      {reshrinkNotice != null && <Text style={styles.notice}>{reshrinkNotice}</Text>}
```

Add to `makeStyles`:

```tsx
  notice: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.body,
    color: colors.textSubtle,
  },
```

- [ ] **Step 2: Typecheck**

Run: `cd apps/mobile && bun run typecheck` — expected: clean.

- [ ] **Step 3: Commit**

```bash
git add "apps/mobile/app/(tabs)/shrink.tsx"
git commit -m "Show a notice when re-shrink fails on the Shrink tab

Was console.warn only — a dead tap. Mirrors the Room's ack line.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 3: Stale completed tasks stop haunting Home and Shrink

A task completed today still shows its completion card (the glow is earned). A task completed before today is treated as no active task.

**Files:**
- Modify: `apps/mobile/src/lib/tasks.ts`
- Test: `apps/mobile/src/lib/tasks-staleness.test.ts` (new)

- [ ] **Step 1: Write the failing test**

Create `apps/mobile/src/lib/tasks-staleness.test.ts`:

```ts
import { describe, expect, test } from 'bun:test';
import { isStaleCompleted } from './tasks';

describe('isStaleCompleted', () => {
  test('null completedAt is never stale', () => {
    expect(isStaleCompleted(null, new Date('2026-06-12T10:00:00'))).toBe(false);
  });

  test('completed today (local) is not stale', () => {
    expect(
      isStaleCompleted('2026-06-12T01:00:00', new Date('2026-06-12T23:00:00')),
    ).toBe(false);
  });

  test('completed yesterday is stale', () => {
    expect(
      isStaleCompleted('2026-06-11T23:59:00', new Date('2026-06-12T00:01:00')),
    ).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd apps/mobile && bun test src/lib/tasks-staleness.test.ts` — expected: FAIL.

- [ ] **Step 3: Implement**

In `apps/mobile/src/lib/tasks.ts`, add at the top: `import { localDateString } from './activity';`

Add above `getLatestTask`:

```ts
/**
 * A completed task is stale once the local calendar day it was completed on
 * has passed. Same-day completions still show the "You did it" card; the next
 * day, Home and Shrink open fresh instead of replaying old steps.
 */
export function isStaleCompleted(completedAt: string | null, now: Date = new Date()): boolean {
  if (!completedAt) return false;
  return localDateString(new Date(completedAt)) !== localDateString(now);
}
```

In `getLatestTask`, after `const taskRow = taskData as TaskRow;` insert:

```ts
  // A task finished before today is done business — treat as no active task.
  if (isStaleCompleted(taskRow.completed_at)) return null;
```

- [ ] **Step 4: Run tests and typecheck**

Run: `cd apps/mobile && bun test src/ && bun run typecheck` — expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/mobile/src/lib/tasks.ts apps/mobile/src/lib/tasks-staleness.test.ts
git commit -m "Treat tasks completed before today as no active task

Home stops replaying a days-old 'You did it' card and Shrink opens
ready for input instead of old checked-off steps.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 4: Home persists completion in an effect, once

**Files:**
- Modify: `apps/mobile/app/(tabs)/index.tsx`

- [ ] **Step 1: Replace the render-body write**

Delete lines 92-95 (`// Persist completion once...` through the `if (task && allDone ...)` block). Add `useEffect` to the react import at line 1, and add this effect after the `useFocusEffect` block (before the early returns — hooks must not sit behind conditionals; compute `allDone` inside the effect from state):

```tsx
  // Persist completion once when every step is done. Lives in an effect so it
  // fires per state change, not per render, and updates local state so the
  // guard holds.
  useEffect(() => {
    if (!task || task.completedAt || steps.length === 0) return;
    if (!steps.every((s) => s.isDone)) return;
    const completedAt = new Date().toISOString();
    setTaskCompleted(task.id, true)
      .then(() => setTask((t) => (t && t.id === task.id ? { ...t, completedAt } : t)))
      .catch(() => {});
  }, [task, steps]);
```

- [ ] **Step 2: Typecheck and commit**

Run: `cd apps/mobile && bun run typecheck` — expected: clean.

```bash
git add "apps/mobile/app/(tabs)/index.tsx"
git commit -m "Persist task completion in an effect, not the render body

The old guard never updated local state, so the write re-fired on
every render while all steps were done.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 5: Notifications actually work: handler, deep link, streak-aware copy

Three fixes in one notification block: (a) a root `setNotificationHandler` so foreground reminders display, (b) a `url` payload + response listener so tapping the reminder routes into the room, (c) streak-aware body copy refreshed from Home.

**Files:**
- Modify: `apps/mobile/src/lib/reminders.ts`
- Modify: `apps/mobile/app/_layout.tsx`
- Modify: `apps/mobile/app/(tabs)/index.tsx`
- Test: `apps/mobile/src/lib/reminders-copy.test.ts` (new)

- [ ] **Step 1: Write the failing test**

Create `apps/mobile/src/lib/reminders-copy.test.ts`:

```ts
import { describe, expect, test } from 'bun:test';
import { reminderBody } from './reminders';

describe('reminderBody', () => {
  test('no activity yet gets the default line', () => {
    expect(reminderBody(0)).toBe("Open Otterly and start the task you've been avoiding.");
  });

  test('active days produce a streak-aware line', () => {
    expect(reminderBody(4)).toBe('You showed up 4 of 7 days this week. One small thing today counts too.');
  });

  test('clamps to the 0..7 window', () => {
    expect(reminderBody(9)).toBe('You showed up 7 of 7 days this week. One small thing today counts too.');
    expect(reminderBody(-1)).toBe("Open Otterly and start the task you've been avoiding.");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd apps/mobile && bun test src/lib/reminders-copy.test.ts` — expected: FAIL.

- [ ] **Step 3: Implement in reminders.ts**

Add to `apps/mobile/src/lib/reminders.ts` (above `applyDailyReminder`):

```ts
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
```

Change `applyDailyReminder`'s signature to `applyDailyReminder(reminderTime: string | null, daysThisWeek = 0)` and its `content` to:

```ts
    content: {
      title: 'One small thing',
      body: reminderBody(daysThisWeek),
      data: { url: REMINDER_URL },
    },
```

Add below `applyDailyReminder`:

```ts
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
```

- [ ] **Step 4: Root handler + tap routing in _layout.tsx**

In `apps/mobile/app/_layout.tsx`, add imports:

```tsx
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
```

(`Text` is already imported from react-native; merge into that import.) At module scope, right after the `TextAny.defaultProps.style` block:

```tsx
// Without a handler, reminders that fire while the app is foregrounded are
// silently suppressed — the user gets nothing, with no pattern they can see.
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}
```

In `ThemedNav`, add tap routing (covers both warm taps and cold starts via the hook's last-response replay):

```tsx
  // Route reminder taps to the URL in the notification payload.
  const lastResponse = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const url = lastResponse?.notification.request.content.data?.url;
    if (typeof url === 'string') router.push(url as never);
  }, [lastResponse]);
```

(Add `useEffect` to the existing react import if not present — it is.)

- [ ] **Step 5: Refresh copy from Home**

In `apps/mobile/app/(tabs)/index.tsx`, import `refreshDailyReminder` from `../../src/lib/reminders`. In the `useFocusEffect` `.then(...)` callback, after `setStreak(...)`, add:

```tsx
          // Keep the daily reminder's copy in step with the real week.
          const days = dates.length > 0 ? computeStreak(dates, localDateString()).daysThisWeek : 0;
          refreshDailyReminder(p?.reminder_time ?? null, days).catch(() => {});
```

- [ ] **Step 6: Settings call site**

`apps/mobile/app/(tabs)/settings.tsx` calls `applyDailyReminder(time)` — the new parameter defaults to 0, so no edit is required. Verify typecheck only.

- [ ] **Step 7: Run tests, typecheck, commit**

Run: `cd apps/mobile && bun test src/ && bun run typecheck` — expected: all PASS.

```bash
git add apps/mobile/src/lib/reminders.ts apps/mobile/src/lib/reminders-copy.test.ts apps/mobile/app/_layout.tsx "apps/mobile/app/(tabs)/index.tsx"
git commit -m "Reminders: foreground handler, tap deep-link, streak-aware copy

Foreground reminders were suppressed (no setNotificationHandler) and
taps landed cold on Home (no payload, no listener). Taps now open the
room via reminder_link, and Home refreshes the body copy with the
real days-this-week count.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 6: Onboarding captures the notification time (PRD 5.1 screen 3)

**Files:**
- Modify: `apps/mobile/app/onboarding/name.tsx`

- [ ] **Step 1: Add the nudge picker**

In `name.tsx`, import `Pressable` from react-native, `radius` is already imported, and add:

```tsx
import { REMINDER_PRESETS, applyDailyReminder } from '../../src/lib/reminders';
import { saveReminderTime } from '../../src/lib/profile';
```

Add state: `const [nudgeTime, setNudgeTime] = useState<string | null>(null);`

Add a shared helper inside the component, and call it from BOTH `handleSubmit` and `handleSkip`, right after the `saveDisplayName`/`skipDisplayName` call and before `router.replace('/')`:

```tsx
  // Best-effort: onboarding never blocks on notification permission. If the
  // user picked a time and the OS says no, they can set it later in Settings.
  async function applyNudgeChoice(userId: string) {
    if (!nudgeTime) return;
    try {
      const result = await applyDailyReminder(nudgeTime);
      if (result.ok) await saveReminderTime(userId, nudgeTime);
    } catch {
      // Silent: Settings is the recovery path.
    }
  }
```

In `handleSubmit`: after `await saveDisplayName(session.user.id, validation.value);` add `await applyNudgeChoice(session.user.id);`. Same in `handleSkip` after `skipDisplayName`.

Render below the name input block (inside the same top `<View>`), copy verbatim:

```tsx
        <Text style={styles.nudgeLabel}>Want a daily nudge?</Text>
        <Text style={styles.nudgeBody}>
          One reminder a day, at a time you pick. You can change it later.
        </Text>
        <View style={styles.chipRow}>
          {REMINDER_PRESETS.filter((p) => p.time !== null).map((preset) => {
            const active = nudgeTime === preset.time;
            return (
              <Pressable
                key={preset.key}
                onPress={() => setNudgeTime(active ? null : preset.time)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
```

Add styles (matching settings.tsx chip styles exactly — Task 12 consolidates them):

```tsx
  nudgeLabel: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.display,
    color: colors.text,
    marginTop: spacing['2xl'],
    marginBottom: spacing.xs,
  },
  nudgeBody: {
    fontSize: typography.fontSize.base,
    color: colors.textMuted,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bodySemibold,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text,
  },
  chipTextActive: {
    color: colors.textOnPrimary,
  },
```

Note: tapping an active chip deselects it (toggle), so "no nudge" needs no extra Off chip in onboarding.

- [ ] **Step 2: Typecheck and commit**

Run: `cd apps/mobile && bun run typecheck` — expected: clean.

```bash
git add apps/mobile/app/onboarding/name.tsx
git commit -m "Onboarding screen 3 captures the daily nudge time

PRD 5.1 put notification-time choice in onboarding; it only lived in
Settings. Optional preset chips, best-effort permission, never blocks.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 7: The room stands alone, checks in repeatedly, and offers a way back

Three room changes: (a) no-taskId entry loads the latest task or falls back to taskless company instead of bouncing home, (b) the check-in recurs every interval instead of firing once, (c) the ended card offers a path back to the steps. Also parse `from=reminder_link`.

**Files:**
- Modify: `apps/mobile/app/room.tsx`
- Modify: `apps/mobile/app/(tabs)/index.tsx`

- [ ] **Step 1: Standalone entry**

In `room.tsx`, import `getLatestTask` alongside `getTaskById` from `../src/lib/tasks`, and `CANNED_GREETING` is already imported. Replace the entry effect's task-loading block (lines 80-89):

```tsx
        const taskId = typeof params.taskId === 'string' ? params.taskId : null;
        // No taskId = standalone entry (Home "Just sit with me", reminder tap).
        // Latest task if one is live, otherwise taskless company.
        const loaded = taskId ? await getTaskById(taskId) : await getLatestTask().catch(() => null);
        if (!mounted) return;
        if (loaded) {
          setTask(loaded.task);
          setSteps(loaded.steps);
        }
```

Replace the `from` parsing (line 91):

```tsx
        const from: EnteredFrom =
          params.from === 'home_card' ? 'home_card'
          : params.from === 'reminder_link' ? 'reminder_link'
          : 'task_button';
        const s = await startSession(loaded?.task.id ?? null, from);
```

And the greeting block becomes conditional (taskless gets the canned line — it already reads right without a task):

```tsx
        if (loaded) {
          const profile = await getProfile(session.user.id).catch(() => null);
          const firstStep = loaded.steps.find((st) => !st.isDone);
          const line = await fetchGreeting(
            loaded.task.title,
            firstStep?.text ?? null,
            profile?.display_name ?? null,
          );
          if (mounted) setGreeting(line);
        } else if (mounted) {
          setGreeting(CANNED_GREETING);
        }
```

Update the module comment at the top of the file: the room no longer "requires a task in v1".

- [ ] **Step 2: Recurring check-in**

Delete `checkinFiredRef` (line 66) and replace the check-in effect (lines 120-127):

```tsx
  // A quiet check-in every interval, for as long as the user sits. Recurring
  // presence is what body-doubling is; one ping is not a session. Timers are
  // throttled in background tabs, which is fine: the check-in is a nudge, the
  // metric is event-derived (design doc).
  useEffect(() => {
    if (phase !== 'sitting') return;
    const t = setTimeout(() => {
      setPhase((p) => (p === 'sitting' ? 'checkin' : p));
    }, checkinMs);
    return () => clearTimeout(t);
  }, [phase, checkinMs]);
```

(Answering a check-in sets phase back to 'sitting', which re-arms the timer — that is the recurrence.)

- [ ] **Step 3: Ended card offers the steps**

In the `phase === 'ended'` return, below `<CompletionCard ... />` inside `styles.endedContainer`, add:

```tsx
        <View style={styles.endedSecondary}>
          <Button label="Back to the steps" variant="ghost" onPress={() => router.replace('/shrink')} />
        </View>
```

Style: `endedSecondary: { marginTop: spacing.sm },`

- [ ] **Step 4: Home gets a taskless entry**

In `apps/mobile/app/(tabs)/index.tsx`, in the `{!task && (...)}` empty-state card's `cardAction` view, under the existing `Shrink a task` button:

```tsx
            <Button
              label="Just sit with me"
              variant="ghost"
              onPress={() => router.push('/room?from=home_card')}
            />
```

- [ ] **Step 5: Typecheck and commit**

Run: `cd apps/mobile && bun run typecheck` — expected: clean.

```bash
git add apps/mobile/app/room.tsx "apps/mobile/app/(tabs)/index.tsx"
git commit -m "Room: standalone entry, recurring check-ins, way back to steps

The room no longer bounces home without a taskId — it loads the
latest task or sits tasklessly, which also gives the reminder deep
link a landing. Check-ins recur every interval instead of once.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 8: Home offers to resume an open room session

**Files:**
- Modify: `apps/mobile/src/lib/bodyDouble.ts`
- Modify: `apps/mobile/app/(tabs)/index.tsx`

- [ ] **Step 1: Query for the open session**

Add to `bodyDouble.ts` (after `closeStaleSessions`):

```ts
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
```

- [ ] **Step 2: Resume card on Home**

In `index.tsx`: import `getOpenSession` (extend the existing `closeStaleSessions` import) and add state `const [openRoom, setOpenRoom] = useState<{ taskId: string | null } | null>(null);`

In the `useFocusEffect`, replace the fire-and-forget `closeStaleSessions().catch(() => {});` line — sequence it so stale sessions are closed before we ask what is open, and fold it into the `Promise.all`:

```tsx
      Promise.all([
        getProfile(session.user.id),
        getLatestTask(),
        // Non-fatal: degrades to no streak card until the daily_activity table exists.
        getActiveDates().catch(() => [] as string[]),
        // Lazy abandonment closure first, then check for a live room to resume.
        closeStaleSessions()
          .then(() => getOpenSession())
          .catch(() => null),
      ])
        .then(([p, latest, dates, open]) => {
          ...existing setters...
          setOpenRoom(open ? { taskId: open.taskId } : null);
```

Render the resume card directly under `{streak && <StreakCard ... />}` (copy verbatim):

```tsx
      {openRoom && (
        <View style={[styles.card, styles.resumeCard]}>
          <Text style={styles.cardLabel}>Your room is still open</Text>
          <Text style={styles.cardBody}>You stepped away. Come back when you're ready.</Text>
          <View style={styles.cardAction}>
            <Button
              label="Go back in"
              variant="secondary"
              onPress={() =>
                router.push(
                  openRoom.taskId
                    ? `/room?taskId=${openRoom.taskId}&from=home_card`
                    : '/room?from=home_card',
                )
              }
            />
          </View>
        </View>
      )}
```

Style: `resumeCard: { marginBottom: spacing.lg },` (the task/empty card below needs the gap).

(Re-entering calls `startSession`, which supersedes the open row — data-level continuity is superseded-by-design; the UX continuity is the point.)

- [ ] **Step 3: Typecheck and commit**

Run: `cd apps/mobile && bun run typecheck` — expected: clean.

```bash
git add apps/mobile/src/lib/bodyDouble.ts "apps/mobile/app/(tabs)/index.tsx"
git commit -m "Home offers to resume an open Sit-With-Me session

Relaunching mid-sit used to land on Home with the session silently
abandoned later. Now Home checks for a live session and offers the
way back in.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 9: Sign-in dead end gets a door, and a finished task asks for an email

**Files:**
- Modify: `apps/mobile/app/signin.tsx`
- Modify: `apps/mobile/app/(tabs)/index.tsx`

- [ ] **Step 1: Start-fresh path on sign-in**

In `signin.tsx`, add state `const [notFound, setNotFound] = useState(false);`. In `handleSendCode`, add `setNotFound(false);` before the try, and replace the catch:

```tsx
    } catch {
      setNotFound(true);
    } finally {
```

Render under the email `TextInput` (inside the `step === 'email'` fragment), copy verbatim:

```tsx
            {notFound && (
              <Text style={styles.notFound}>
                No account with that email. Check the spelling, or start fresh below.
              </Text>
            )}
```

Style: `notFound: { fontSize: typography.fontSize.sm, color: colors.textMuted, marginTop: spacing.sm },`

In the actions view, under the Send code button (email step only):

```tsx
            {notFound && (
              <Button
                label="Start fresh"
                variant="ghost"
                size="md"
                disabled={busy}
                onPress={() => router.replace('/onboarding/welcome')}
              />
            )}
```

Also clear `setNotFound(false)` inside `onChangeText={setEmail}` — wrap it: `onChangeText={(t) => { setEmail(t); setNotFound(false); }}`.

- [ ] **Step 2: Email nudge after the win**

In `index.tsx`, the session object is available. Under the `{task && allDone && <CompletionCard .../>}` block, inside the same conditional area, add a follow-up nudge shown only when no email is attached:

```tsx
      {task && allDone && !session.user.email && (
        <View style={styles.emailNudge}>
          <Button
            label="Add an email so this is saved"
            variant="ghost"
            onPress={() => router.push('/settings')}
          />
        </View>
      )}
```

Style: `emailNudge: { marginTop: spacing.sm },`

- [ ] **Step 3: Typecheck and commit**

Run: `cd apps/mobile && bun run typecheck` — expected: clean.

```bash
git add apps/mobile/app/signin.tsx "apps/mobile/app/(tabs)/index.tsx"
git commit -m "Sign-in dead end gets a Start fresh door; email nudge after a win

Anonymous users who reinstalled hit 'no account' with no way forward.
And the moment after a finished task is the right time to ask for the
email that makes the streak survive a lost phone.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 10: Copy coherence pass

One name for the feature, one verb for the action, contractions everywhere. All strings verbatim; all passed fernando-copy + fernando-adhd-ph-filter 2026-06-12.

**Files:**
- Modify: `apps/mobile/app/onboarding/welcome.tsx`
- Modify: `apps/mobile/app/(tabs)/index.tsx`
- Modify: `apps/mobile/app/(tabs)/shrink.tsx`
- Modify: `apps/mobile/app/room.tsx`
- Modify: `apps/mobile/src/features/shrink/StepRow.tsx`

- [ ] **Step 1: Apply the string changes**

| File | Old | New |
|---|---|---|
| `welcome.tsx:34` | `A body-double for the moment you can't start.` | `Company for the moment you can't start.` |
| `index.tsx:109-110` | `Pick one thing you have been avoiding. We will break it into small steps you can actually start.` | `Pick one thing you've been avoiding. We'll break it into small steps you can actually start.` |
| `index.tsx:127` | `{doneCount} of {total} steps` | `{doneCount} of {total} done` |
| `index.tsx:145` | `buttonLabel="Shrink another"` | `buttonLabel="Shrink another task"` |
| `shrink.tsx:311` | `label="New task"` | `label="Shrink another task"` |
| `shrink.tsx:346` | `buttonLabel="Start something new"` | `buttonLabel="Shrink another task"` |
| `room.tsx:244` | `'Breaking it smaller...'` | `'Breaking it down...'` |
| `StepRow.tsx:44` | `'Breaking down...'` | `'Breaking it down...'` |

Update the welcome.tsx header comment to note the copy re-pass date (2026-06-12).

- [ ] **Step 2: Typecheck and commit**

Run: `cd apps/mobile && bun run typecheck` — expected: clean.

```bash
git add apps/mobile/app/onboarding/welcome.tsx "apps/mobile/app/(tabs)/index.tsx" "apps/mobile/app/(tabs)/shrink.tsx" apps/mobile/app/room.tsx apps/mobile/src/features/shrink/StepRow.tsx
git commit -m "Copy coherence: one feature name, one verb, contractions

'Body-double' off the welcome screen (the in-product name is Sit with
me), four new-task labels collapsed into 'Shrink another task', the
shrink verb unified to 'Breaking it down', Home warmed to contractions.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 11: Cleanup — web shell tokens, dead files, fonts, radii, line-heights

**Files:**
- Modify: `apps/mobile/app/+html.tsx`
- Delete: `apps/mobile/constants/Colors.ts`, `apps/mobile/components/ExternalLink.tsx`, `apps/mobile/components/useColorScheme.ts`, `apps/mobile/components/useColorScheme.web.ts`
- Modify: `apps/mobile/app/_layout.tsx`
- Modify: `apps/mobile/src/features/shrink/StepRow.tsx`
- Modify: `packages/design-system/src/tokens/typography.ts` + the raw-multiplier call sites

- [ ] **Step 1: Web shell uses brand tokens, manual theme only**

In `+html.tsx`, add `import { colorsLight } from '@otterly/design-system';` and replace the `responsiveBackground` const:

```tsx
// The app repaints over <body> once the manual theme loads (DESIGN.md: theme
// is a manual toggle, never system-following), so the shell only needs the
// light background to avoid a white-to-brand flicker.
const responsiveBackground = `
body {
  background-color: ${colorsLight.background};
}`;
```

- [ ] **Step 2: Delete dead template files (verify zero importers first)**

```bash
cd apps/mobile && grep -rn "constants/Colors\|ExternalLink\|useColorScheme" app src components --include="*.tsx" --include="*.ts" | grep -v "components/useColorScheme\|components/ExternalLink"
```
Expected: no output (the only matches are the dead files themselves). Then:

```bash
git rm apps/mobile/constants/Colors.ts apps/mobile/components/ExternalLink.tsx apps/mobile/components/useColorScheme.ts apps/mobile/components/useColorScheme.web.ts
```

(`useClientOnlyValue.*` stays — `(tabs)/_layout.tsx` imports it.)

- [ ] **Step 3: Drop unused fonts**

In `_layout.tsx` `useFonts`: delete the `SpaceMono: require(...)` line and the `Fraunces_400Regular,` line (and its import specifier at the top). `rm apps/mobile/assets/fonts/SpaceMono-Regular.ttf`.

- [ ] **Step 4: Radius + line-height tokens**

`StepRow.tsx` checkbox style: `borderRadius: 12` → `borderRadius: radius.pill`.

In `packages/design-system/src/tokens/typography.ts`, extend `lineHeight` (pixel-identical to today's raw multipliers):

```ts
  lineHeight: {
    tight: 1.2,
    snug: 1.4,
    normal: 1.5,
    comfy: 1.6,
    relaxed: 1.75,
  },
```

Replace every raw multiplier with the matching token (`* 1.6` → `* typography.lineHeight.comfy`, `* 1.5` → `* typography.lineHeight.normal`, `* 1.4` → `* typography.lineHeight.snug`) in: `shrink.tsx` (398, 409), `firstshrink.tsx` (182, 193, 224), `CompletionCard.tsx` (86), `index.tsx`, `room.tsx` (341, 346, 383), `StepRow.tsx` (stepText). Find them all:

```bash
cd apps/mobile && grep -rn "fontSize\.\w*'*\]*\s*\*\s*1\.[0-9]" app src
```

- [ ] **Step 5: Typecheck, test, commit**

Run: `cd apps/mobile && bun test src/ && bun run typecheck` — expected: PASS. Also `cd packages/design-system && bunx tsc --noEmit 2>/dev/null || true` (or the package's own typecheck if defined).

```bash
git add -A apps/mobile/app/+html.tsx apps/mobile/app/_layout.tsx apps/mobile/src/features/shrink/StepRow.tsx packages/design-system/src/tokens/typography.ts "apps/mobile/app/(tabs)/shrink.tsx" apps/mobile/app/onboarding/firstshrink.tsx apps/mobile/src/components/CompletionCard.tsx "apps/mobile/app/(tabs)/index.tsx" apps/mobile/app/room.tsx
git commit -m "Cleanup: web shell on brand tokens, dead template files out

+html.tsx painted #000 via prefers-color-scheme against both the dark
token and the manual-toggle decision. Dead Expo template files and
unused fonts removed; raw line-height multipliers and a hardcoded
radius moved onto tokens (pixel-identical).

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 12: Design system grows Chip, Card, and Input

Three one-off chip implementations, four hand-rolled card surfaces, five independent inputs. Extract once, replace call sites. No visual changes intended — match the dominant existing style (settings chips for Chip; `radius.md` + `surface` for Input, which standardizes the two `surfaceMuted` inputs in settings).

**Files:**
- Create: `packages/design-system/src/components/Chip.tsx`, `Card.tsx`, `Input.tsx`
- Modify: `packages/design-system/src/components/index.ts`
- Modify call sites: `settings.tsx`, `name.tsx` (chips from Task 6), `DifficultySelector.tsx`, `index.tsx`, `StreakCard.tsx`, `signin.tsx`, `shrink.tsx`, `firstshrink.tsx`

- [ ] **Step 1: Chip**

`packages/design-system/src/components/Chip.tsx`:

```tsx
import { Pressable, Text, type PressableProps, type ViewStyle } from 'react-native';
import { typography, spacing, radius } from '../tokens';
import { useTheme } from '../theme';

export type ChipProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  selected?: boolean;
  /** Stretch to share the row equally (DifficultySelector layout). */
  grow?: boolean;
};

// Selectable pill. One implementation for reminder presets, theme toggle,
// difficulty dial, and the onboarding nudge picker.
export function Chip({ label, selected = false, grow = false, ...rest }: ChipProps) {
  const { colors } = useTheme();
  const container: ViewStyle = {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...(grow ? { flex: 1 } : {}),
    ...(selected
      ? { backgroundColor: colors.primary, borderColor: colors.primary }
      : { backgroundColor: colors.surfaceMuted, borderColor: colors.border }),
  };
  return (
    <Pressable
      accessibilityState={{ selected }}
      style={container}
      {...rest}
    >
      <Text
        style={{
          fontSize: typography.fontSize.sm,
          fontFamily: typography.fontFamily.bodySemibold,
          fontWeight: typography.fontWeight.semibold,
          color: selected ? colors.textOnPrimary : colors.text,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
```

- [ ] **Step 2: Card**

`packages/design-system/src/components/Card.tsx`:

```tsx
import { View, type ViewProps } from 'react-native';
import { spacing, radius } from '../tokens';
import { useTheme } from '../theme';

export type CardProps = ViewProps & {
  /** Border color override for emphasis (e.g. danger). Defaults to the border token. */
  borderColor?: string;
};

// The standard surface: surface + border + lg radius + lg padding. One
// implementation so card geometry stays identical product-wide.
export function Card({ borderColor, style, ...rest }: CardProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: borderColor ?? colors.border,
          borderRadius: radius.lg,
          padding: spacing.lg,
        },
        style,
      ]}
      {...rest}
    />
  );
}
```

- [ ] **Step 3: Input**

`packages/design-system/src/components/Input.tsx`:

```tsx
import { TextInput, type TextInputProps } from 'react-native';
import { typography, spacing, radius } from '../tokens';
import { useTheme } from '../theme';

export type InputProps = TextInputProps;

// The standard text input: surface background, md radius, base padding.
// Pass multiline + a minHeight via style for the task box.
export function Input({ style, ...rest }: InputProps) {
  const { colors } = useTheme();
  return (
    <TextInput
      placeholderTextColor={colors.textSubtle}
      style={[
        {
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radius.md,
          paddingHorizontal: spacing.base,
          paddingVertical: spacing.md,
          fontSize: typography.fontSize.base,
          color: colors.text,
          backgroundColor: colors.surface,
        },
        style,
      ]}
      {...rest}
    />
  );
}
```

Export all three from `packages/design-system/src/components/index.ts`:

```ts
export { Chip } from './Chip';
export type { ChipProps } from './Chip';
export { Card } from './Card';
export type { CardProps } from './Card';
export { Input } from './Input';
export type { InputProps } from './Input';
```

- [ ] **Step 4: Replace call sites**

- `settings.tsx`: reminder chips and appearance chips → `<Chip label=... selected={active} onPress=... disabled=... accessibilityRole="button" />` (keep the `{saving ? '...' : preset.label}` label logic). Cards: replace each `<View style={styles.card}>` with `<Card style={styles.cardGap}>` where `cardGap: { gap: spacing.xs }`; the danger card becomes `<Card borderColor={colors.danger} style={styles.cardGap}>` (get `colors` from the existing `useTheme()` call). The two `accountInput` TextInputs → `<Input ... style={styles.accountInputSpacing} />` with `accountInputSpacing: { marginTop: spacing.sm, backgroundColor: colors.surfaceMuted }` — keep the muted background to avoid a visual change, via a themed style. Delete the now-unused `card`, `chip*`, `accountInput` styles.
- `name.tsx`: the Task 6 chips → `<Chip>`; the name input → `<Input style={styles.inputSize} />` with `inputSize: { fontSize: typography.fontSize.lg }`. Delete replaced styles.
- `DifficultySelector.tsx`: chips → `<Chip grow label={opt.label} selected={selected} onPress={() => onChange(opt.value)} accessibilityRole="radio" accessibilityState={{ checked: selected }} accessibilityLabel={opt.label} hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }} />`. NOTE: idle difficulty chips currently have no border-width difference but DO have a border; selected chips had none — with Chip, selected gets `borderColor: colors.primary`, visually identical fill. Keep the radiogroup wrapper.
- `index.tsx`: `<View style={styles.card}>` (empty + current-task + resume cards) → `<Card>`; keep inner spacing styles. Delete the `card` style.
- `StreakCard.tsx`: outer `<View style={styles.card}>` → `<Card style={styles.spacing}>` with `spacing: { marginBottom: spacing.lg }`. Delete the `card` style.
- `signin.tsx`, `shrink.tsx` (textInput, keep `minHeight: 100`, `borderRadius` note below, multiline props stay on the element), `firstshrink.tsx`: replace TextInputs with `<Input>`; pass the screen-specific bits via `style` (`{ minHeight: 100, lineHeight: ..., borderRadius: radius.lg }` for the two task boxes so the big input keeps its lg radius; `{ fontSize: typography.fontSize.lg }` for signin). Delete replaced styles.
- StepTimer's compact duration/control chips are deliberately NOT migrated (different size/radius scale; they are timer controls, not selection chips).

- [ ] **Step 5: Typecheck, test, commit**

Run: `cd apps/mobile && bun test src/ && bun run typecheck` — expected: PASS.

```bash
git add packages/design-system/src/components "apps/mobile/app/(tabs)/settings.tsx" apps/mobile/app/onboarding/name.tsx apps/mobile/src/features/shrink/DifficultySelector.tsx "apps/mobile/app/(tabs)/index.tsx" apps/mobile/src/features/streak/StreakCard.tsx apps/mobile/app/signin.tsx "apps/mobile/app/(tabs)/shrink.tsx" apps/mobile/app/onboarding/firstshrink.tsx
git commit -m "Design system: shared Chip, Card, Input replace one-offs

Three chip implementations, four hand-rolled card surfaces, and five
independent text inputs collapse into design-system components. No
intended visual change.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 13: Full verification

- [ ] **Step 1: Unit tests + typecheck** — `cd apps/mobile && bun test src/ && bun run typecheck`. Expected: all pass.
- [ ] **Step 2: Web smoke** — start Metro (`cd apps/mobile && bun run web`, serves http://localhost:8081) and verify with the browse tool: Home renders (greeting, streak card), Shrink tab empty state shows the input + "Shrink it", Settings renders chips (light + dark toggle works), onboarding welcome shows the new subtitle and the name screen shows the nudge chips, `/room?from=home_card` renders the pulse without bouncing home (dev: append `checkinSec=5` and confirm the check-in re-fires after answering Yes). Screenshot each, copy any failures to ~/Desktop.
- [ ] **Step 3: Fix anything found, amend or follow-up commit, re-verify.**
