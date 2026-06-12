import { supabase } from './supabase';
import type { Difficulty, Step, Task } from '../features/shrink/types';
import { isStaleCompleted } from './task-staleness';
export { isStaleCompleted } from './task-staleness';

// --- DB row shapes (snake_case) ---

type TaskRow = {
  id: string;
  title: string;
  difficulty: string;
  created_at: string;
  completed_at: string | null;
};

type StepRow = {
  id: string;
  task_id: string;
  text: string;
  position: number;
  is_done: boolean;
  done_at: string | null;
};

// --- Mappers ---

function mapTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    difficulty: row.difficulty as Difficulty,
    createdAt: row.created_at,
    completedAt: row.completed_at,
  };
}

function mapStep(row: StepRow): Step {
  return {
    id: row.id,
    text: row.text,
    isDone: row.is_done,
    position: row.position,
  };
}

// --- Public API ---

/**
 * Inserts a task row and its steps. RLS + default `auth.uid()` on user_id.
 * No user_id passed explicitly.
 */
export async function createTaskWithSteps(
  title: string,
  difficulty: Difficulty,
  stepTexts: string[],
): Promise<{ task: Task; steps: Step[] }> {
  const { data: taskData, error: taskError } = await supabase
    .from('tasks')
    .insert({ title, difficulty })
    .select()
    .single();

  if (taskError) throw taskError;

  const taskRow = taskData as TaskRow;

  const stepInserts = stepTexts.map((text, i) => ({
    task_id: taskRow.id,
    text,
    position: i,
  }));

  const { data: stepsData, error: stepsError } = await supabase
    .from('task_steps')
    .insert(stepInserts)
    .select();

  if (stepsError) throw stepsError;

  const steps = (stepsData as StepRow[]).map(mapStep);

  return { task: mapTask(taskRow), steps };
}

/**
 * Returns the most recent task and its steps for the current user, or null.
 */
export async function getLatestTask(): Promise<{ task: Task; steps: Step[] } | null> {
  const { data: taskData, error: taskError } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (taskError) throw taskError;
  if (!taskData) return null;

  const taskRow = taskData as TaskRow;

  // A task finished before today is done business — treat as no active task.
  if (isStaleCompleted(taskRow.completed_at)) return null;

  const { data: stepsData, error: stepsError } = await supabase
    .from('task_steps')
    .select('*')
    .eq('task_id', taskRow.id)
    .order('position', { ascending: true });

  if (stepsError) throw stepsError;

  const steps = (stepsData as StepRow[]).map(mapStep);

  return { task: mapTask(taskRow), steps };
}

/**
 * Marks a task complete (or not) by stamping completed_at.
 * Called when every step is done, so Home can show a finished state.
 */

export async function getTaskById(taskId: string): Promise<{ task: Task; steps: Step[] } | null> {
  const { data: taskData, error: taskError } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', taskId)
    .maybeSingle();

  if (taskError) throw taskError;
  if (!taskData) return null;

  const taskRow = taskData as TaskRow;

  const { data: stepsData, error: stepsError } = await supabase
    .from('task_steps')
    .select('*')
    .eq('task_id', taskRow.id)
    .order('position', { ascending: true });

  if (stepsError) throw stepsError;

  return { task: mapTask(taskRow), steps: (stepsData as StepRow[]).map(mapStep) };
}

export async function setTaskCompleted(taskId: string, completed: boolean): Promise<void> {
  const { error } = await supabase
    .from('tasks')
    .update({ completed_at: completed ? new Date().toISOString() : null })
    .eq('id', taskId);

  if (error) throw error;
}

/**
 * Marks a persisted step as done or not done.
 * Only call this for steps without isLocal=true.
 */
export async function setStepDone(stepId: string, isDone: boolean): Promise<void> {
  const { error } = await supabase
    .from('task_steps')
    .update({
      is_done: isDone,
      done_at: isDone ? new Date().toISOString() : null,
    })
    .eq('id', stepId);

  if (error) throw error;
}
