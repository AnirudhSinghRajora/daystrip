import { type LocalDate, noonOf } from '../domain/day';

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
/** Saturday, 26 December */
export const dateFull = formatter({ weekday: 'long', day: 'numeric', month: 'long' });
