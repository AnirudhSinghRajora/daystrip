import type { Task } from './task';

export type NewTask = Omit<Task, 'id' | 'done'>;

export type TaskAction =
  { type: 'add'; id: string; task: NewTask } | { type: 'toggleDone'; id: string };

/** Every change to the day goes through here. */
export function updateTasks(tasks: readonly Task[], action: TaskAction): readonly Task[] {
  switch (action.type) {
    case 'add':
      return [...tasks, { ...action.task, id: action.id, done: false }];
    case 'toggleDone':
      return tasks.map((task) => (task.id === action.id ? { ...task, done: !task.done } : task));
  }
}
