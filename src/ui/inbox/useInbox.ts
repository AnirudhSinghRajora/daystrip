import { useCallback, useState } from 'react';
import type { TaskStore } from '../../data';
import type { LocalDate } from '../../domain/day';
import { type InboxTask, unplanned } from '../../domain/inbox';
import type { Task } from '../../domain/task';
import type { NewTask } from '../../domain/taskList';
import { strings } from '../../strings';
import { type Commit, newId } from '../useTasks';

const text = strings.inbox;

/** Tasks with no time yet. `commit` is how changes that also touch the day are saved. */
export function useInbox(store: TaskStore, date: LocalDate, commit: Commit) {
  const [items, setItems] = useState(() => store.inbox());
  const reload = useCallback(() => setItems(store.inbox()), [store]);

  /** Saves a change that also touches the inbox. */
  const commitBoth = useCallback<Commit>(
    (work, notice) => {
      const back = () => {
        notice?.undo();
        reload();
      };
      commit(work, notice && { message: notice.message, undo: back });
      reload();
    },
    [reload, commit],
  );
  const apply = useCallback(
    (work: () => void, message?: string, undo = () => {}) =>
      commitBoth(work, message ? { message, undo } : undefined),
    [commitBoth],
  );

  /** Adds a task, and says so where the inbox itself isn't on screen. */
  const add = useCallback(
    (task: Omit<NewTask, 'start'>, quietly: boolean) => {
      const item = unplanned({ ...task, id: newId() }, Date.now());
      const message = quietly ? undefined : text.kept;
      apply(
        () => store.keep(item),
        message,
        () => store.drop(item.id),
      );
    },
    [apply, store],
  );

  const change = useCallback((item: InboxTask) => apply(() => store.keep(item)), [apply, store]);

  const remove = useCallback(
    (item: InboxTask) =>
      apply(
        () => store.drop(item.id),
        strings.deleted(item.title),
        () => store.keep(item),
      ),
    [apply, store],
  );

  const plan = useCallback(
    (item: InboxTask, task: Task, message: string) =>
      apply(
        () => store.plan(date, task),
        message,
        () => store.unplan(item),
      ),
    [apply, store, date],
  );

  const unplan = useCallback(
    (task: Task, changes: NewTask) =>
      apply(
        () => store.unplan(unplanned({ ...changes, id: task.id }, Date.now())),
        text.movedIn,
        () => store.plan(date, task),
      ),
    [apply, store, date],
  );

  return { items, reload, commit: commitBoth, add, change, remove, plan, unplan };
}
export type Inbox = ReturnType<typeof useInbox>;
