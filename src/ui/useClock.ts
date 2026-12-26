import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { type LocalDate, toLocalDate } from '../domain/day';
import { minutesSinceMidnight, msUntilNextMinute } from '../domain/time';

export interface Clock {
  date: LocalDate;
  /** Wall-clock minutes since midnight. */
  minutes: number;
}

const read = (now: Date): Clock => ({ date: toLocalDate(now), minutes: minutesSinceMidnight(now) });

/** The local date and time. Updates every minute, and on return to the app. */
export function useClock(): Clock {
  const [clock, setClock] = useState(() => read(new Date()));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      const now = new Date();
      setClock(read(now));
      clearTimeout(timer);
      timer = setTimeout(refresh, msUntilNextMinute(now));
    };
    refresh();
    // Timers pause while the app is in the background, so check again on return.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);

  return clock;
}
