import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { type LocalDate, msUntilTomorrow, toLocalDate } from '../domain/day';

/** Today's date. Updates at midnight, and on return to the app after time or travel. */
export function useToday(): LocalDate {
  const [today, setToday] = useState(() => toLocalDate(new Date()));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      const now = new Date();
      setToday(toLocalDate(now));
      clearTimeout(timer);
      timer = setTimeout(refresh, msUntilTomorrow(now));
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

  return today;
}
