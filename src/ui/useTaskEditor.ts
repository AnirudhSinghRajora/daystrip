import { useCallback, useMemo, useState } from 'react';
import type { TaskStore } from '../data';
import type { LocalDate } from '../domain/day';
import type { InboxTask } from '../domain/inbox';
import { type Draft, TASK_COLORS, type Task } from '../domain/task';
import type { NewTask } from '../domain/taskList';
import { settle, tick } from './haptics';
import type { Inbox } from './inbox/useInbox';
import { getSettings } from './settings/useSettings';
import type { TaskChange } from './sheet/TaskSheet';
import type { DayTasks } from './useTasks';

interface Options {
  store: TaskStore;
  date: LocalDate;
  day: DayTasks;
  inbox: Inbox;
  /** Shows the inbox again, for when a task opened from it is still waiting. */
  onBackToInbox: () => void;
  /** Something with a reminder was saved. */
  onRemind: () => void;
}

/** What is open in the task sheet: a new task, one from the day, or one from the inbox. */
interface Open {
  draft: Draft;
  task: Task | null;
  item: InboxTask | null;
}

/** Opens tasks in the sheet, and puts what comes out of it in the right place. */
export function useTaskEditor(options: Options) {
  const { store, date, day, inbox, onBackToInbox, onRemind } = options;
  const [open, setOpen] = useState<Open | null>(null);
  const { draft = null, task: editing = null, item = null } = open ?? {};
  const saved = day.tasks;

  const savedRepeat = useMemo(
    () => (editing?.routine && store.routine(editing.routine.id, date)?.repeat) || null,
    [editing, store, date],
  );
  // While a task is open in the sheet, the day already shows it with the changes.
  const tasks = useMemo(
    () =>
      editing && draft
        ? saved.map((task) => (task.id === editing.id ? { ...task, ...draft } : task))
        : saved,
    [saved, editing, draft],
  );

  const count = saved.length;
  const startNew = useCallback(
    (start: number) => {
      tick();
      const color = TASK_COLORS[count % TASK_COLORS.length] ?? 'marigold';
      const duration = getSettings().usualLength;
      setOpen({ draft: { start, duration, color }, task: null, item: null });
    },
    [count],
  );
  const openTask = useCallback((task: Task) => {
    tick();
    const { start, duration, color } = task;
    setOpen({ draft: { start, duration, color }, task, item: null });
  }, []);
  const openItem = useCallback((item: InboxTask, start: number) => {
    tick();
    const { duration, color } = item;
    setOpen({ draft: { start, duration, color }, task: null, item });
  }, []);
  const change = useCallback(
    (draft: Draft) => setOpen((current) => current && { ...current, draft }),
    [],
  );

  const close = useCallback(() => {
    setOpen(null);
    if (item) onBackToInbox();
  }, [item, onBackToInbox]);

  const submit = ({ task, day: to, repeat, following }: TaskChange, message: string) => {
    if (item) {
      inbox.plan(item, { ...task, id: item.id, done: false, routine: null }, message);
    } else if (!editing) {
      day.add(task, repeat);
    } else if (to !== date) {
      day.moveTo(editing, task, to);
    } else if (following) {
      day.editFollowing(editing, task, repeat);
    } else {
      settle();
      day.edit(editing.id, task);
    }
    setOpen(null);
    if (task.remind !== null) onRemind();
  };

  /** Keeps what is in the sheet, without a time. */
  const keep = (task: NewTask) => {
    if (item) {
      const { start, ...rest } = task;
      inbox.change({ ...item, ...rest });
      return close();
    }
    if (editing) inbox.unplan(editing, task);
    else inbox.add(task, false);
    setOpen(null);
  };

  const deleteItem = () => {
    if (item) inbox.remove(item);
    setOpen(null);
  };

  return {
    draft,
    editing,
    item,
    savedRepeat,
    tasks,
    startNew,
    openTask,
    openItem,
    change,
    close,
    submit,
    keep,
    deleteItem,
  };
}
