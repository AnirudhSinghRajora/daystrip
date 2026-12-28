import { REMIND_BEFORE } from './reminders.ts';
import { DEFAULT_DURATION, DURATIONS } from './schedule.ts';
import type { Task } from './task.ts';

/** The moments the app vibrates, in the order the settings list them. */
export const VIBRATION_KEYS = [
  'vibrateLift',
  'vibrateStep',
  'vibrateSettle',
  'vibrateDone',
  'vibrateTap',
] as const;
export type VibrationKey = (typeof VIBRATION_KEYS)[number];

/** What people can change about the app. None of it changes their tasks. */
export interface Settings extends Record<VibrationKey, boolean> {
  /** How tall an hour is on the timeline. */
  hourSize: 'compact' | 'normal' | 'roomy';
  /** Start and end on the ruler for a tapped task. */
  exactTimes: boolean;
  /** On tasks that share a time, say when they start instead of how long they take. */
  startTimes: boolean;
  /** Faint lines across the whole timeline. */
  hourLines: boolean;
  /** Minutes a new task takes until someone says otherwise. */
  usualLength: number;
  /** As in a task: minutes before the start, 0 for at the start, null for none. */
  usualReminder: Task['remind'];
  doneSound: boolean;
  confetti: boolean;
  /** Only while the focus view is open. */
  keepAwake: boolean;
  /** What the focus view does when its task runs out of time. */
  timeUp: 'nothing' | 'vibrate' | 'sound';
  /** Off silences every kind below it, without forgetting which were on. */
  vibrate: boolean;
}

const ON_OFF = [true, false] as const;

/** Every choice there is. Anything else that turns up in saved settings is ignored. */
export const CHOICES: { readonly [K in keyof Settings]: readonly Settings[K][] } = {
  hourSize: ['compact', 'normal', 'roomy'],
  exactTimes: ON_OFF,
  startTimes: ON_OFF,
  hourLines: ON_OFF,
  usualLength: DURATIONS,
  usualReminder: [null, ...REMIND_BEFORE],
  doneSound: ON_OFF,
  confetti: ON_OFF,
  keepAwake: ON_OFF,
  timeUp: ['nothing', 'vibrate', 'sound'],
  vibrate: ON_OFF,
  vibrateLift: ON_OFF,
  vibrateStep: ON_OFF,
  vibrateSettle: ON_OFF,
  vibrateDone: ON_OFF,
  vibrateTap: ON_OFF,
};

export const DEFAULTS: Settings = {
  hourSize: 'normal',
  exactTimes: true,
  startTimes: false,
  hourLines: false,
  usualLength: DEFAULT_DURATION,
  usualReminder: 0,
  doneSound: true,
  confetti: true,
  keepAwake: false,
  timeUp: 'nothing',
  vibrate: true,
  vibrateLift: true,
  vibrateStep: true,
  vibrateSettle: true,
  vibrateDone: true,
  vibrateTap: true,
};

const KEYS = Object.keys(DEFAULTS) as (keyof Settings)[];

function parse(text: string | null): Record<string, unknown> {
  try {
    const saved: unknown = JSON.parse(text ?? '{}');
    return typeof saved === 'object' && saved !== null ? { ...saved } : {};
  } catch {
    return {};
  }
}

/** Reads saved settings. One that is missing or makes no sense goes back to its default. */
export function readSettings(text: string | null): Settings {
  const saved = parse(text);
  const known = KEYS.filter((key) => (CHOICES[key] as readonly unknown[]).includes(saved[key]));
  return { ...DEFAULTS, ...Object.fromEntries(known.map((key) => [key, saved[key]])) };
}

/** Leaves out what nobody changed, so a better default in a later version still reaches them. */
export function writeSettings(settings: Settings): string {
  const changed = KEYS.filter((key) => settings[key] !== DEFAULTS[key]);
  return JSON.stringify(Object.fromEntries(changed.map((key) => [key, settings[key]])));
}

export const isDefault = (settings: Settings) =>
  KEYS.every((key) => settings[key] === DEFAULTS[key]);
