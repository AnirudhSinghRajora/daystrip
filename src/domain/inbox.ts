import type { Task } from './task.ts';

/** Something to do that has no day or time yet. */
export interface InboxTask
  extends Pick<Task, 'id' | 'title' | 'icon' | 'color' | 'duration' | 'remind' | 'note' | 'steps'> {
  /** When it went in, in milliseconds. Only for keeping them in order. */
  added: number;
}

/** The task it becomes once it has a time. */
export function planned({ added, ...rest }: InboxTask, start: number): Task {
  return { ...rest, start, done: false, routine: null };
}

/** What is left of a task without its time. */
export function unplanned(task: Omit<Task, 'start' | 'done' | 'routine'>, added: number) {
  const { id, title, icon, color, duration, remind, note, steps } = task;
  return { id, title, icon, color, duration, remind, note, steps, added } satisfies InboxTask;
}
