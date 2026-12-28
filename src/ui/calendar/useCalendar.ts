import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { nativeCalendar, type PhoneCalendar, type PhoneEvent } from '../../../modules/calendar';
import { calendarDay, momentsAround } from '../../domain/calendar';
import { daysBetween, type LocalDate } from '../../domain/day';
import { askToRead } from './askToRead';

/** Days read at once on both sides, so changing the day shows its events right away. */
const DAYS_AROUND = 10;
/** Read more once the day shown is this close to the end of what was read. */
const DAYS_LEFT = 3;
/** A sync reports many small changes in a row. */
const SETTLE_MS = 400;

const isAllowed = () => nativeCalendar?.allowed() ?? false;

/** The phone's calendar on the day shown. Only ever read. `onChange` runs when it changes. */
export function useCalendar(date: LocalDate, onChange: () => void) {
  const [allowed, setAllowed] = useState(isAllowed);
  const [refused, setRefused] = useState(false);
  const [calendars, setCalendars] = useState<readonly PhoneCalendar[]>([]);
  const [entries, setEntries] = useState<readonly PhoneEvent[]>([]);

  const middle = useRef(date);
  const latest = useRef(0);
  const read = useCallback(async () => {
    const mayRead = isAllowed();
    setAllowed(mayRead);
    // Slower answers to earlier questions are out of date.
    latest.current += 1;
    const turn = latest.current;
    if (!nativeCalendar || !mayRead) {
      setCalendars([]);
      setEntries([]);
      return;
    }
    const { from, to } = momentsAround(middle.current, DAYS_AROUND);
    try {
      const found = await Promise.all([
        nativeCalendar.calendars(),
        nativeCalendar.events(from, to),
      ]);
      if (turn !== latest.current) return;
      setCalendars(found[0]);
      setEntries(found[1]);
    } catch (error) {
      // The day works without it, and the next change tries again.
      console.error(error);
    }
  }, []);

  useEffect(() => {
    const near = Math.abs(daysBetween(middle.current, date)) <= DAYS_AROUND - DAYS_LEFT;
    if (near) return;
    middle.current = date;
    read();
  }, [date, read]);

  // Access and time zone can both change while the app is away.
  useEffect(() => {
    read();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') read();
    });
    return () => subscription.remove();
  }, [read]);

  useEffect(() => {
    if (!nativeCalendar || !allowed) return;
    let timer: ReturnType<typeof setTimeout>;
    const subscription = nativeCalendar.addListener('onChange', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        read();
        onChange();
      }, SETTLE_MS);
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [allowed, read, onChange]);

  const ask = useCallback(async () => {
    setRefused(!(await askToRead()));
    read();
    onChange();
  }, [read, onChange]);

  const show = useCallback(
    (id: string, shown: boolean) => {
      nativeCalendar?.show(id, shown);
      setCalendars((current) =>
        current.map((item) => (item.id === id ? { ...item, shown } : item)),
      );
      read();
      onChange();
    },
    [read, onChange],
  );

  const day = useMemo(() => calendarDay(entries, date), [entries, date]);
  return { exists: nativeCalendar !== null, allowed, refused, calendars, day, ask, show };
}

export type CalendarAccess = ReturnType<typeof useCalendar>;
