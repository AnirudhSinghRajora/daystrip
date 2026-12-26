import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { playDone } from '../../modules/sounds';
import type { TaskStore } from '../data';
import type { Times } from '../domain/adjust';
import type { LocalDate } from '../domain/day';
import { type NewTask, type TaskAction, updateTasks } from '../domain/taskList';
import { strings } from '../strings';
import { celebrate, settle, tick } from './haptics';

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** One day's tasks. Every change shows at once and is saved straight away. */
export function useTasks(store: TaskStore, date: LocalDate) {
  const [day, setDay] = useState(() => ({ date, tasks: store.tasksOn(date) }));
  // Midnight has passed while the app was open.
  if (day.date !== date) setDay({ date, tasks: store.tasksOn(date) });

  // Two quick taps can both arrive before React redraws, and the second must build on the first.
  const latest = useRef(day);
  useLayoutEffect(() => {
    latest.current = day;
  }, [day]);

  const change = useCallback(
    (action: TaskAction) => {
      const { date, tasks } = latest.current;
      const next = updateTasks(tasks, action);
      latest.current = { date, tasks: next };
      setDay(latest.current);
      try {
        store.save(
          date,
          next.filter((task) => !tasks.includes(task)),
        );
      } catch (error) {
        console.error(error);
        Alert.alert(strings.notSaved.title, strings.notSaved.body);
      }
    },
    [store],
  );

  const add = useCallback(
    (task: NewTask) => {
      settle();
      change({ type: 'add', id: newId(), task });
    },
    [change],
  );

  const toggleDone = useCallback(
    (id: string, wasDone: boolean) => {
      if (wasDone) {
        tick();
      } else {
        celebrate();
        playDone();
      }
      change({ type: 'toggleDone', id });
    },
    [change],
  );

  const reschedule = useCallback(
    (id: string, times: Times) => change({ type: 'reschedule', id, times }),
    [change],
  );

  return { tasks: day.tasks, add, toggleDone, reschedule };
}
