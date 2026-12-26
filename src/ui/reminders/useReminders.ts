import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { nativeReminders, type ReminderStatus } from '../../../modules/reminders';
import type { TaskStore } from '../../data';
import { addDays, toLocalDate } from '../../domain/day';
import { remindersFor } from '../../domain/reminders';
import { strings } from '../../strings';
import type { TimeFormat } from '../useTimeFormat';
import { askPermission } from './askPermission';

const text = strings.reminders;

/** Null where this phone can't have reminders yet. */
const readStatus = (): ReminderStatus | null => nativeReminders?.status() ?? null;

/** Hands the planned reminders to the phone, which fires them without the app. */
export function useReminders(store: TaskStore, format: TimeFormat) {
  const [status, setStatus] = useState(readStatus);

  const sync = useCallback(() => {
    if (!nativeReminders) return;
    // From yesterday, because a task can run past midnight.
    const days = store.daysFrom(addDays(toLocalDate(new Date()), -1));
    const reminders = [...days].flatMap(([date, tasks]) =>
      remindersFor(date, tasks).map(({ minutesBefore, ...reminder }) => {
        const start = format.time(reminder.at + minutesBefore);
        const body =
          minutesBefore > 0
            ? text.startsAt(start)
            : strings.timeRange(start, format.time(reminder.until));
        return { ...reminder, body };
      }),
    );
    nativeReminders.set(JSON.stringify(reminders), text.channel).catch(console.error);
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
    nativeReminders?.sendTest(text.test.title, text.test.body, seconds, text.channel);
  }, []);

  return { status, sync, ask, sendTest };
}
