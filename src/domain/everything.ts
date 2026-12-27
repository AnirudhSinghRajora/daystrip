import type { LocalDate } from './day.ts';
import type { InboxTask } from './inbox.ts';
import type { Routine } from './routine.ts';
import type { Task } from './task.ts';

/** All that is saved, as it goes into a backup. */
export interface Everything {
  tasks: ReadonlyArray<Task & { date: LocalDate }>;
  /** `except` holds the days the rule leaves out. */
  routines: ReadonlyArray<Routine & { except: readonly LocalDate[] }>;
  inbox: readonly InboxTask[];
}
