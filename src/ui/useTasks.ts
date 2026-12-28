import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { playDone } from '../../modules/sounds';
import type { TaskStore } from '../data';
import type { LocalDate } from '../domain/day';
import { nextDay, type Repeat, type Routine } from '../domain/routine';
import type { Task } from '../domain/task';
import { type NewTask, type TaskAction, updateTasks } from '../domain/taskList';
import { strings } from '../strings';
import { dateShort } from './dates';
import { celebrate, settle, tick } from './haptics';
import { getSettings } from './settings/useSettings';

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Says what just happened, with a way back for a few seconds. */
export interface Notice {
  key: string;
  message: string;
  undo: () => void;
}

/** Saves a change that reaches beyond this day's list, and can offer to undo it. */
export type Commit = (work: () => void, notice?: Omit<Notice, 'key'>) => void;

/** Says so if a change can't be saved, and returns whether it was. */
function persist(work: () => void): boolean {
  try {
    work();
    return true;
  } catch (error) {
    console.error(error);
    Alert.alert(strings.notSaved.title, strings.notSaved.body);
    return false;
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

  /** For changes that reach beyond this day, or that a routine has to work out. */
  const reload = useCallback(() => {
    const { date } = latest.current;
    latest.current = { date, tasks: store.tasksOn(date) };
    setDay(latest.current);
  }, [store]);

  const [notice, setNotice] = useState<Notice | null>(null);
  const dismissNotice = useCallback(() => setNotice(null), []);
  /** Any day can be on screen by the time something is undone, so it is loaded again. */
  const offerUndo = useCallback(
    (message: string, undo: () => void) => {
      const back = () => {
        settle();
        setNotice(null);
        save(undo);
        reload();
      };
      setNotice({ key: newId(), message, undo: back });
    },
    [save, reload],
  );

  const commit = useCallback<Commit>(
    (work, notice) => {
      settle();
      const saved = save(work);
      reload();
      if (saved && notice) offerUndo(notice.message, notice.undo);
    },
    [save, reload, offerUndo],
  );

  /** Says when a new rule starts, if that isn't today's screen, or it would seem lost. */
  const sayStart = useCallback(
    (routine: Routine, undo: () => void) => {
      const first = nextDay(routine, routine.from);
      if (first && first !== routine.from) offerUndo(strings.startsOn(dateShort(first)), undo);
    },
    [offerUndo],
  );

  const add = useCallback(
    (task: NewTask, repeat: Repeat | null) => {
      settle();
      if (!repeat) return change({ type: 'add', id: newId(), task });
      const { date } = latest.current;
      const routine = { ...task, id: newId(), repeat, from: date, until: null };
      save(() => store.addRoutine(routine));
      reload();
      sayStart(routine, () => store.endRoutine(routine.id, date, null));
    },
    [change, save, reload, sayStart, store],
  );

  const toggleDone = useCallback(
    (id: string, wasDone: boolean) => {
      if (wasDone) {
        tick();
      } else {
        celebrate();
        if (getSettings().doneSound) playDone();
      }
      change({ type: 'toggleDone', id });
    },
    [change],
  );

  const edit = useCallback(
    (id: string, changes: Partial<NewTask>) => change({ type: 'edit', id, changes }),
    [change],
  );

  /** Changes a task and every one after it. Without `repeat`, this one is the last. */
  const editFollowing = useCallback(
    (task: Task, changes: NewTask, repeat: Repeat | null) => {
      settle();
      const { date } = latest.current;
      const old = task.routine && store.routine(task.routine.id, date);
      const next = repeat && {
        ...changes,
        id: newId(),
        repeat,
        from: date,
        until: old?.until ?? null,
      };
      save(() => {
        const undoRule = old ? store.endRoutine(old.id, date, next) : null;
        if (!old && next) store.addRoutine(next);
        // The rule makes this day's task again, unless it was started, or no longer repeats.
        if (task.done || !next || changes.steps.some(({ done }) => done)) {
          store.save(date, [{ ...task, ...changes, routine: next && { id: next.id, date } }]);
        } else if (!old) {
          store.remove([task]);
        }
        if (!next) return;
        sayStart(next, () => {
          if (undoRule) return undoRule();
          store.endRoutine(next.id, date, null);
          store.save(date, [task]);
        });
      });
      reload();
    },
    [save, reload, sayStart, store],
  );

  const remove = useCallback(
    (task: Task) => {
      settle();
      const { date } = latest.current;
      change({ type: 'remove', id: task.id });
      offerUndo(strings.deleted(task.title), () => store.save(date, [task]));
    },
    [change, offerUndo, store],
  );

  /** Deletes a repeating task from this day on. */
  const removeFollowing = useCallback(
    (task: Task) => {
      const { routine } = task;
      if (!routine) return remove(task);
      settle();
      save(() => {
        const undo = store.endRoutine(routine.id, routine.date, null);
        // Finished tasks stay, but this one was asked for by name.
        if (task.done) store.remove([task]);
        offerUndo(strings.repeat.deletedFollowing(task.title), undo);
      });
      reload();
    },
    [remove, save, reload, offerUndo, store],
  );

  const moveTo = useCallback(
    (task: Task, changes: NewTask, to: LocalDate) => {
      const { date } = latest.current;
      commit(() => store.save(to, [{ ...task, ...changes }]), {
        message: strings.moved(dateShort(to)),
        undo: () => store.save(date, [task]),
      });
    },
    [commit, store],
  );

  return {
    tasks: day.tasks,
    add,
    toggleDone,
    edit,
    editFollowing,
    remove,
    removeFollowing,
    moveTo,
    commit,
    reload,
    notice,
    dismissNotice,
  };
}
export type DayTasks = ReturnType<typeof useTasks>;
