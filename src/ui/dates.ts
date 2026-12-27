import { addDays, type LocalDate, noonOf } from '../domain/day';
import type { Weekday } from '../domain/routine';

// Creating a formatter is slow, so each is made once.
const formatter = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat(undefined, options);
  return (date: LocalDate) => format.format(noonOf(date));
};

/** Saturday */
export const weekday = formatter({ weekday: 'long' });
/** Sat */
export const weekdayShort = formatter({ weekday: 'short' });
/** 26 December */
export const dayAndMonth = formatter({ day: 'numeric', month: 'long' });
/** Sat, 26 Dec */
export const dateShort = formatter({ weekday: 'short', day: 'numeric', month: 'short' });
/** 26 December 2026 */
export const dateLong = formatter({ day: 'numeric', month: 'long', year: 'numeric' });
/** Saturday, 26 December */
export const dateFull = formatter({ weekday: 'long', day: 'numeric', month: 'long' });

const SUNDAY = '2026-12-27';
export const weekdayName = (day: Weekday) => weekday(addDays(SUNDAY, day));
export const weekdayNameShort = (day: Weekday) => weekdayShort(addDays(SUNDAY, day));
