import { type LocalDate, noonOf, toLocalDate } from '../domain/day.ts';
import type { Everything } from '../domain/everything.ts';
import type { Repeat, Weekday } from '../domain/routine.ts';
import type { Step } from '../domain/task.ts';
import { DAY_MINUTES } from '../domain/time.ts';
import { knownColor, knownIcon } from './values.ts';

/** The format is described in docs/BACKUP_FORMAT.md. Raise this when older apps can't read it. */
const FORMAT = 1;
const APP = 'daystrip';
const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

export interface Backup {
  /** The day it was saved. */
  saved: LocalDate;
  everything: Everything;
}

/** Why a file can't be used. */
export type Unreadable = 'notBackup' | 'newer' | 'damaged';

const pad = (value: number) => String(value).padStart(2, '0');
const toClock = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
const toRule = (repeat: Repeat) =>
  'every' in repeat
    ? { every: repeat.every }
    : { weekdays: repeat.weekdays.map((day) => WEEKDAYS[day]) };

export function writeBackup({ saved, everything }: Backup): string {
  const { tasks, routines, inbox } = everything;
  const file = {
    app: APP,
    format: FORMAT,
    saved,
    tasks: tasks.map(({ id, date, start, ...task }) => ({
      id,
      date,
      start: toClock(start),
      ...task,
    })),
    routines: routines.map(({ id, start, repeat, ...routine }) => ({
      id,
      start: toClock(start),
      ...routine,
      ...toRule(repeat),
    })),
    inbox,
  };
  return `${JSON.stringify(file, null, 2)}\n`;
}

/** Thrown for any value that doesn't belong, because half a backup must never be restored. */
class Damaged extends Error {}

type Fields = Record<string, unknown>;

function check<T>(value: T, right: boolean): T {
  if (!right) throw new Damaged();
  return value;
}
const fields = (value: unknown) =>
  check(value as Fields, typeof value === 'object' && value !== null && !Array.isArray(value));
const list = (value: unknown) => check(value as unknown[], Array.isArray(value));
const text = (value: unknown) => check(value as string, typeof value === 'string' && value !== '');
const whole = (value: unknown, least: number, most: number) =>
  check(
    value as number,
    Number.isInteger(value) && Number(value) >= least && Number(value) <= most,
  );

function day(value: unknown): LocalDate {
  const date = text(value);
  // Turning it into a moment and back also catches days like 30 February.
  return check(date, /^\d{4}-\d{2}-\d{2}$/.test(date) && toLocalDate(noonOf(date)) === date);
}

function clock(value: unknown): number {
  const [, hours, minutes] = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(text(value)) ?? [];
  return check(Number(hours) * 60 + Number(minutes), minutes !== undefined);
}

/** Every id once, or one task would quietly replace another. */
function distinct<T extends { id: string }>(items: T[]): T[] {
  return check(items, new Set(items.map(({ id }) => id)).size === items.length);
}

function readStep(value: unknown): Step {
  const { title, done = false } = fields(value);
  return { title: text(title), done: check(done as boolean, typeof done === 'boolean') };
}

/** What a task has wherever it is. Files made by hand can leave out all but the first three. */
const readCommon = (row: Fields) => ({
  id: text(row.id),
  title: text(row.title),
  duration: whole(row.duration, 1, DAY_MINUTES),
  icon: knownIcon(row.icon),
  color: knownColor(row.color),
  remind: row.remind == null ? null : whole(row.remind, 0, DAY_MINUTES),
  note: row.note == null ? '' : check(row.note as string, typeof row.note === 'string'),
  steps: row.steps == null ? [] : list(row.steps).map(readStep),
});

function readTask(value: unknown): Everything['tasks'][number] {
  const row = fields(value);
  const { done = false } = row;
  const from = row.routine == null ? null : fields(row.routine);
  return {
    ...readCommon(row),
    date: day(row.date),
    start: clock(row.start),
    done: check(done as boolean, typeof done === 'boolean'),
    routine: from && { id: text(from.id), date: day(from.date) },
  };
}

function readRepeat(row: Fields): Repeat {
  check(row, (row.every == null) !== (row.weekdays == null));
  if (row.every != null) return { every: whole(row.every, 1, 10_000) };
  const names = list(row.weekdays);
  check(names, names.length > 0 && names.every((name) => WEEKDAYS.some((day) => day === name)));
  const days = WEEKDAYS.map((name, index) => (names.includes(name) ? (index as Weekday) : null));
  return { weekdays: days.filter((day) => day !== null) };
}

function readRoutine(value: unknown): Everything['routines'][number] {
  const row = fields(value);
  return {
    ...readCommon(row),
    start: clock(row.start),
    repeat: readRepeat(row),
    from: day(row.from),
    until: row.until == null ? null : day(row.until),
    except: row.except == null ? [] : list(row.except).map(day),
  };
}

function readInboxTask(value: unknown): Everything['inbox'][number] {
  const row = fields(value);
  const added = row.added == null ? 0 : whole(row.added, 0, Number.MAX_SAFE_INTEGER);
  return { ...readCommon(row), added };
}

function parse(source: string): Fields | null {
  try {
    // Some editors put an invisible mark at the start, which JSON doesn't allow.
    return fields(JSON.parse(source.replace(/^\uFEFF/, '')));
  } catch {
    return null;
  }
}

/** Checks all of a file before anything is changed. */
export function readBackup(source: string): Backup | Unreadable {
  const file = parse(source);
  if (file?.app !== APP) return 'notBackup';
  if (typeof file.format === 'number' && file.format > FORMAT) return 'newer';
  try {
    whole(file.format, 1, FORMAT);
    return {
      saved: day(file.saved),
      everything: {
        tasks: distinct(list(file.tasks).map(readTask)),
        routines: distinct(list(file.routines).map(readRoutine)),
        inbox: distinct(list(file.inbox).map(readInboxTask)),
      },
    };
  } catch (error) {
    if (error instanceof Damaged) return 'damaged';
    throw error;
  }
}
