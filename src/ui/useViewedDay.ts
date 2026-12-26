import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { type LocalDate, toLocalDate } from '../domain/day';

/**
 * The day on screen. It starts at today, moves on with it at midnight, and goes back
 * to it when the app is opened again on another day.
 */
export function useViewedDay(today: LocalDate) {
  const [viewed, setViewed] = useState({ date: today, today });
  if (viewed.today !== today) {
    setViewed({ date: viewed.date === viewed.today ? today : viewed.date, today });
  }

  const show = useCallback((date: LocalDate) => setViewed((now) => ({ ...now, date })), []);

  const lastUsed = useRef(today);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      const current = toLocalDate(new Date());
      if (state === 'active' && lastUsed.current !== current) show(current);
      lastUsed.current = current;
    });
    return () => subscription.remove();
  }, [show]);

  return { date: viewed.date, show };
}
