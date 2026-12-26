export const TASK_COLORS = ['marigold', 'coral', 'sky', 'moss', 'rose', 'lagoon'] as const;
export type TaskColor = (typeof TASK_COLORS)[number];

export const TASK_ICONS = [
  'circle',
  'sun',
  'coffee',
  'meal',
  'work',
  'call',
  'study',
  'exercise',
  'walk',
  'shopping',
  'home',
  'travel',
  'music',
  'sleep',
] as const;
export type TaskIcon = (typeof TASK_ICONS)[number];

export interface Task {
  id: string;
  title: string;
  icon: TaskIcon;
  color: TaskColor;
  /** Wall-clock minutes since local midnight. */
  start: number;
  /** Minutes. */
  duration: number;
  done: boolean;
  /** Minutes before the start for an early reminder, 0 for only at the start, null for none. */
  remind: number | null;
}

/** A task being added, before it has a name. */
export type Draft = Pick<Task, 'start' | 'duration' | 'color'>;
