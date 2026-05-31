export type Difficulty = 'easy' | 'medium' | 'hard';

export type Step = {
  id: string;
  text: string;
  isDone: boolean;
  position: number;
  /** True for steps created locally by re-shrink (no DB row, no setStepDone calls). */
  isLocal?: boolean;
};

export type Task = {
  id: string;
  title: string;
  difficulty: Difficulty;
  createdAt: string;
  completedAt: string | null;
};
