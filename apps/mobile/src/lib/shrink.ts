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
  // Lazy import keeps the React Native dependency chain out of the module
  // top-level, allowing pure unit tests to import this file without loading RN.
  const { supabase } = await import('./supabase');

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
