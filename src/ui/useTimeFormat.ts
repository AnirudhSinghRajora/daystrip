import { useCalendars } from 'expo-localization';
import { useMemo } from 'react';
import { splitDuration } from '../domain/time';
import { strings } from '../strings';

export interface TimeFormat {
  /** 9:30 am, or 09:30 on a 24-hour clock. */
  time: (minutes: number) => string;
  /** The time without am or pm, for where space is tight and nearby labels say which. */
  bare: (minutes: number) => string;
  /** 9 am, or 09:00 on a 24-hour clock. */
  hour: (hour: number) => string;
}

const at = (minutes: number) => new Date(2000, 0, 1, 0, minutes);

/** Follows the phone's language and its 12 or 24-hour clock setting. */
export function useTimeFormat(): TimeFormat {
  const is24Hour = useCalendars()[0]?.uses24hourClock ?? false;
  return useMemo(() => {
    const hourCycle = is24Hour ? 'h23' : 'h12';
    const hour = is24Hour ? '2-digit' : 'numeric';
    const full = new Intl.DateTimeFormat(undefined, { hour, minute: '2-digit', hourCycle });
    const short = new Intl.DateTimeFormat(undefined, { hour: 'numeric', hourCycle });
    return {
      time: (minutes) => full.format(at(minutes)),
      bare: (minutes) =>
        full
          .formatToParts(at(minutes))
          .filter((part) => part.type !== 'dayPeriod')
          .map((part) => part.value)
          .join('')
          .trim(),
      hour: (value) => (is24Hour ? full : short).format(at(value * 60)),
    };
  }, [is24Hour]);
}

export function formatDuration(total: number): string {
  const { hours, minutes } = splitDuration(total);
  return strings.duration(hours, minutes);
}
