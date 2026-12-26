import type { Task } from './task';

export type NewTask = Omit<Task, 'id' | 'done'>;

export type TaskAction =
  | { type: 'add'; id: string; task: NewTask }
  | { type: 'toggleDone'; id: string }
  | { type: 'edit'; id: string; changes: Partial<NewTask> }
  | { type: 'remove'; id: string }
  | { type: 'restore'; task: Task };

/** Every change to the day goes through here. */
export function updateTasks(tasks: readonly Task[], action: TaskAction): readonly Task[] {
  switch (action.type) {
    case 'add':
      return [...tasks, { ...action.task, id: action.id, done: false }];
    case 'edit':
      return tasks.map((task) => (task.id === action.id ? { ...task, ...action.changes } : task));
    case 'remove':
      return tasks.filter((task) => task.id !== action.id);
    case 'restore':
      return [...tasks, action.task];
    case 'toggleDone':
      return tasks.map((task) => (task.id === action.id ? { ...task, done: !task.done } : task));
  }
}
