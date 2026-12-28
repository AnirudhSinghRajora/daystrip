import { nativeCalendar } from '../../../modules/calendar';
import type { CalendarEvent } from '../../domain/calendar';
import { type LocalDate, noonOf } from '../../domain/day';
import { tick } from '../haptics';

/** Changing an event is the calendar app's job, so that is where a tap leads. */
export function openEvent({ entry }: CalendarEvent) {
  tick();
  nativeCalendar?.openEvent(entry.event, entry.begin, entry.end);
}

export function openDay(date: LocalDate) {
  tick();
  nativeCalendar?.openDay(noonOf(date).getTime());
}
