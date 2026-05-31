import { supabase } from './supabase';
import type { Difficulty } from '../features/shrink/types';

/**
 * Calls the `shrink-task` edge function and returns the list of step texts.
 * Throws a clear Error on any failure or malformed response.
 */
export async function shrinkTask(task: string, difficulty: Difficulty): Promise<string[]> {
  const { data, error } = await supabase.functions.invoke('shrink-task', {
    body: { task, difficulty },
  });

  if (error) {
    throw new Error(`shrink-task failed: ${error.message}`);
  }

  if (data == null) {
    throw new Error('shrink-task returned no data');
  }

  const steps: unknown = (data as Record<string, unknown>).steps;

  if (
    !Array.isArray(steps) ||
    !steps.every((s: unknown): s is string => typeof s === 'string')
  ) {
    throw new Error('shrink-task response missing a valid steps array');
  }

  return steps;
}
