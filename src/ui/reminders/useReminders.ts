import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import {
  type NativeReminder,
  nativeReminders,
  type ReminderStatus,
  type ReminderWords,
} from '../../../modules/reminders';
import type { TaskStore } from '../../data';
import { addDays, toLocalDate } from '../../domain/day';
import { remindersFor } from '../../domain/reminders';
import { strings } from '../../strings';
import type { TimeFormat } from '../useTimeFormat';
import { askPermission } from './askPermission';

const text = strings.reminders;
const words: ReminderWords = text.onReminder;

/**
 * How far ahead the phone knows about repeating tasks. It starts over each time the
 * app opens, so they only run out if nobody opens it for this long.
 */
const ROUTINE_DAYS = 60;
/** Keeps a very full plan quick to hand over. */
const MOST_REMINDERS = 400;

/** Null where this phone can't have reminders yet. */
const readStatus = (): ReminderStatus | null => nativeReminders?.status() ?? null;

/** Hands the planned reminders to the phone, which fires them without the app. */
export function useReminders(store: TaskStore, format: TimeFormat) {
  const [status, setStatus] = useState(readStatus);

  const sync = useCallback(() => {
    if (!nativeReminders) return;
    // From yesterday, because a task can run past midnight.
    const today = toLocalDate(new Date());
    const days = store.daysFrom(addDays(today, -1), addDays(today, ROUTINE_DAYS));
    const reminders = [...days]
      .flatMap(([date, tasks]) => remindersFor(date, tasks))
      .sort((a, b) => (a.date === b.date ? a.at - b.at : a.date < b.date ? -1 : 1))
      .slice(0, MOST_REMINDERS)
      .map(({ minutesBefore, ...reminder }): NativeReminder => {
        const start = format.time(reminder.at + minutesBefore);
        const body =
          minutesBefore > 0
            ? text.startsAt(start)
            : strings.timeRange(start, format.time(reminder.until));
        return { ...reminder, body, early: minutesBefore > 0 };
      });
    nativeReminders.set(JSON.stringify(reminders), JSON.stringify(words)).catch(console.error);
  }, [store, format]);

  // Permissions, the clock format and the date can all change while the app is away.
  useEffect(() => {
    sync();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      setStatus(readStatus());
      sync();
    });
    return () => subscription.remove();
  }, [sync]);

  const asked = useRef(false);
  /** Asks once each time the app opens, and after that only when told to. */
  const ask = useCallback(async (again = false) => {
    if (!nativeReminders || nativeReminders.status().allowed || (asked.current && !again)) return;
    asked.current = true;
    const couldAsk = await askPermission();
    setStatus(readStatus());
    if (!couldAsk && again) nativeReminders.openNotificationSettings();
  }, []);

  const sendTest = useCallback((seconds: number) => {
    nativeReminders?.sendTest(seconds);
  }, []);

  return { status, sync, ask, sendTest };
}

export type Reminders = ReturnType<typeof useReminders>;
