import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { playDone } from '../../modules/sounds';
import type { TaskStore } from '../data';
import type { LocalDate } from '../domain/day';
import type { Task } from '../domain/task';
import { type NewTask, type TaskAction, updateTasks } from '../domain/taskList';
import { strings } from '../strings';
import { celebrate, settle, tick } from './haptics';

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** A task that was deleted, or moved to another day. */
interface Departure {
  /** As it was before. */
  task: Task;
  from: LocalDate;
  to: LocalDate | null;
}

/** Says so if a change can't be saved. */
function persist(work: () => void) {
  try {
    work();
  } catch (error) {
    console.error(error);
    Alert.alert(strings.notSaved.title, strings.notSaved.body);
  }
}

/** One day's tasks. Every change shows at once, is saved straight away, then reported. */
export function useTasks(store: TaskStore, date: LocalDate, onSaved: () => void) {
  const [day, setDay] = useState(() => ({ date, tasks: store.tasksOn(date) }));
  // Midnight has passed while the app was open.
  if (day.date !== date) setDay({ date, tasks: store.tasksOn(date) });

  // Two quick taps can both arrive before React redraws, and the second must build on the first.
  const latest = useRef(day);
  useLayoutEffect(() => {
    latest.current = day;
  }, [day]);

  const save = useCallback(
    (work: () => void) =>
      persist(() => {
        work();
        onSaved();
      }),
    [onSaved],
  );

  const change = useCallback(
    (action: TaskAction) => {
      const { date, tasks } = latest.current;
      const next = updateTasks(tasks, action);
      latest.current = { date, tasks: next };
      setDay(latest.current);
      const changed = next.filter((task) => !tasks.includes(task));
      const removed = tasks.filter((task) => !next.some(({ id }) => id === task.id));
      save(() => {
        if (changed.length > 0) store.save(date, changed);
        if (removed.length > 0) store.remove(removed);
      });
    },
    [store, save],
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

  const edit = useCallback(
    (id: string, changes: Partial<NewTask>) => change({ type: 'edit', id, changes }),
    [change],
  );

  /** The last task that left this day, for as long as it can still be brought back. */
  const [departure, setDeparture] = useState<Departure | null>(null);
  const remove = useCallback(
    (task: Task) => {
      settle();
      setDeparture({ task, from: latest.current.date, to: null });
      change({ type: 'remove', id: task.id });
    },
    [change],
  );
  const moveTo = useCallback(
    (id: string, changes: NewTask, to: LocalDate) => {
      const { date: from, tasks } = latest.current;
      const task = tasks.find((item) => item.id === id);
      if (!task) return;
      settle();
      setDeparture({ task, from, to });
      latest.current = { date: from, tasks: updateTasks(tasks, { type: 'remove', id }) };
      setDay(latest.current);
      save(() => store.save(to, [{ ...task, ...changes }]));
    },
    [store, save],
  );
  const forgetDeparture = useCallback(() => setDeparture(null), []);
  const undoDeparture = useCallback(() => {
    if (!departure) return;
    settle();
    setDeparture(null);
    save(() => {
      store.save(departure.from, [departure.task]);
      // Any day can be on screen by now, including the one the task was moved to.
      const { date } = latest.current;
      setDay({ date, tasks: store.tasksOn(date) });
    });
  }, [departure, store, save]);

  return {
    tasks: day.tasks,
    add,
    toggleDone,
    edit,
    remove,
    moveTo,
    departure,
    undoDeparture,
    forgetDeparture,
  };
}
