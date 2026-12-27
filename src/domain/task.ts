import type { LocalDate } from './day';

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

/** A small part of a task, ticked off on its own. */
export interface Step {
  title: string;
  done: boolean;
}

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
  /** Anything worth remembering, or empty. */
  note: string;
  steps: readonly Step[];
  /** The routine that made it, and the day it was made for. It may have moved since. */
  routine: { id: string; date: LocalDate } | null;
}

/** A task with nothing written beyond its title. */
export const NO_DETAILS: Pick<Task, 'note' | 'steps'> = { note: '', steps: [] };

/** A task being added, before it has a name. */
export type Draft = Pick<Task, 'start' | 'duration' | 'color'>;
