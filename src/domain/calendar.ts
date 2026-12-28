import { type LocalDate, noonOf, toLocalDate } from './day.ts';
import type { Span } from './layout.ts';
import { DAY_MINUTES, minutesSinceMidnight } from './time.ts';

/** One time something happens in the phone's calendar. */
export interface CalendarEntry {
  event: string;
  title: string;
  /** Moments in time, in milliseconds. For an all-day event, midnight UTC. */
  begin: number;
  end: number;
  allDay: boolean;
  color: string;
}

/** The part of an event that falls on one day. Never changed here, only shown. */
export interface CalendarEvent extends Span {
  entry: CalendarEntry;
  /** The times on the clock when it really begins and ends, which can be on other days. */
  from: number;
  until: number;
}

export interface CalendarDay {
  timed: readonly CalendarEvent[];
  /** Everything that covers the whole day. */
  allDay: readonly CalendarEntry[];
}

export const NO_EVENTS: CalendarDay = { timed: [], allDay: [] };

/** Some events are only a moment, such as a bill that is due. They still need a visible block. */
const SHORTEST = 15;

/** An all-day event is stored in UTC, so its dates are the UTC ones wherever the phone is. */
const utcDate = (moment: number): LocalDate => new Date(moment).toISOString().slice(0, 10);

const coversDay = ({ begin, end }: CalendarEntry, date: LocalDate) =>
  utcDate(begin) <= date && date < utcDate(Math.max(end, begin + 1) + 86_399_999);

/** Where a moment falls on a day, in wall-clock minutes. Outside the day it is one of its ends. */
function minuteOn(date: LocalDate, moment: number): number {
  const local = new Date(moment);
  const day = toLocalDate(local);
  if (day < date) return 0;
  return day > date ? DAY_MINUTES : minutesSinceMidnight(local);
}

/** What the calendar holds for one day, on the clock where the phone is now. */
export function calendarDay(entries: readonly CalendarEntry[], date: LocalDate): CalendarDay {
  const timed: CalendarEvent[] = [];
  const allDay: CalendarEntry[] = [];
  for (const entry of entries) {
    if (entry.allDay) {
      if (coversDay(entry, date)) allDay.push(entry);
      continue;
    }
    const top = minuteOn(date, entry.begin);
    const bottom = minuteOn(date, entry.end);
    const startsToday = toLocalDate(new Date(entry.begin)) === date;
    if (top === DAY_MINUTES || (bottom === 0 && !startsToday)) continue;
    if (top === 0 && bottom === DAY_MINUTES) {
      allDay.push(entry);
      continue;
    }
    // Also when the clocks go back during an event and it seems to end before it starts.
    const duration = Math.max(bottom - top, SHORTEST);
    const start = Math.min(top, DAY_MINUTES - duration);
    timed.push({
      id: `${entry.event}@${entry.begin}`,
      start,
      duration,
      from: minutesSinceMidnight(new Date(entry.begin)),
      until: minutesSinceMidnight(new Date(entry.end)),
      entry,
    });
  }
  return { timed, allDay };
}

/** The moments to ask the phone about, for everything that touches these days. */
export function momentsAround(date: LocalDate, days: number): { from: number; to: number } {
  const noon = noonOf(date).getTime();
  // A day more on both sides, because all-day events follow UTC.
  const reach = (days + 1) * 86_400_000;
  return { from: noon - reach, to: noon + reach };
}
