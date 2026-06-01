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

/**
 * Calls the `shrink-task` edge function and returns the step texts plus an
 * optional intro line. Throws a clear Error on any failure or malformed response.
 */
export async function shrinkTask(
  task: string,
  difficulty: Difficulty,
  opts: ShrinkOptions = {},
): Promise<ShrinkResult> {
  const { data, error } = await supabase.functions.invoke('shrink-task', {
    body: { task, difficulty, mode: opts.substep ? 'substep' : 'task' },
  });

  if (error) {
    throw new Error(`shrink-task failed: ${error.message}`);
  }

  if (data == null) {
    throw new Error('shrink-task returned no data');
  }

  const record = data as Record<string, unknown>;
  const steps: unknown = record.steps;

  if (
    !Array.isArray(steps) ||
    !steps.every((s: unknown): s is string => typeof s === 'string')
  ) {
    throw new Error('shrink-task response missing a valid steps array');
  }

  const intro = typeof record.intro === 'string' ? record.intro : '';

  return { steps, intro };
}
