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

/** Says so if a change can't be saved. */
function persist(work: () => void) {
  try {
    work();
  } catch (error) {
    console.error(error);
    Alert.alert(strings.notSaved.title, strings.notSaved.body);
  }
}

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
      const changed = next.filter((task) => !tasks.includes(task));
      const removed = tasks.filter((task) => !next.some(({ id }) => id === task.id));
      persist(() => {
        if (changed.length > 0) store.save(date, changed);
        if (removed.length > 0) store.remove(removed);
      });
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

  const edit = useCallback(
    (id: string, changes: Partial<NewTask>) => change({ type: 'edit', id, changes }),
    [change],
  );

  /** The last deleted task, for as long as it can still be brought back. */
  const [deleted, setDeleted] = useState<{ date: LocalDate; task: Task } | null>(null);
  const remove = useCallback(
    (task: Task) => {
      settle();
      setDeleted({ date: latest.current.date, task });
      change({ type: 'remove', id: task.id });
    },
    [change],
  );
  const forgetDeleted = useCallback(() => setDeleted(null), []);
  const undoRemove = useCallback(() => {
    if (!deleted) return;
    settle();
    setDeleted(null);
    const { date, task } = deleted;
    if (date === latest.current.date) change({ type: 'restore', task });
    // Its day is no longer on screen, but that is still where it belongs.
    else persist(() => store.save(date, [task]));
  }, [deleted, change, store]);

  return {
    tasks: day.tasks,
    add,
    toggleDone,
    edit,
    remove,
    deleted: deleted?.task ?? null,
    undoRemove,
    forgetDeleted,
  };
}
