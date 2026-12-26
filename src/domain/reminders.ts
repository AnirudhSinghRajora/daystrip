import type { LocalDate } from './day.ts';
import type { Task } from './task.ts';

/** Choices for `remind`, in minutes before the start. */
export const REMIND_BEFORE = [0, 5, 10, 15, 30] as const;

export interface Reminder {
  /** Changes whenever the reminder should fire again, such as after a move. */
  key: string;
  taskId: string;
  title: string;
  date: LocalDate;
  /** Wall-clock minutes from midnight on `date`. Below zero is the evening before. */
  at: number;
  /** From here on it is too late to be useful. */
  until: number;
  /** 0 for the one at the start. */
  minutesBefore: number;
}

/** Every reminder for these tasks. What is past or still to come is decided when they are set. */
export function remindersFor(date: LocalDate, tasks: readonly Task[]): Reminder[] {
  return tasks.flatMap((task) => {
    const { id, title, start, duration, done, remind } = task;
    if (done || remind === null) return [];
    const reminder = (minutesBefore: number, until: number): Reminder => {
      const at = start - minutesBefore;
      return {
        key: `${id}|${date}|${at}|${minutesBefore}`,
        taskId: id,
        title,
        date,
        at,
        until,
        minutesBefore,
      };
    };
    const atStart = reminder(0, start + duration);
    return remind > 0 ? [reminder(remind, start), atStart] : [atStart];
  });
}
