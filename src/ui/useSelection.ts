import { useCallback, useState } from 'react';
import type { TaskStore } from '../data';
import type { LocalDate } from '../domain/day';
import { startAt } from '../domain/schedule';
import type { Task } from '../domain/task';
import { tick } from './haptics';
import { useSetting } from './settings/useSettings';

interface Options {
  store: TaskStore;
  date: LocalDate;
  onNew: (start: number) => void;
  onOpen: (task: Task) => void;
  onRemove: (task: Task) => void;
}

/** The task picked out on the timeline, and what tapping, editing and deleting do to it. */
export function useSelection({ store, date, onNew, onOpen, onRemove }: Options) {
  const [selectedId, select] = useState<string | null>(null);
  /** A repeating task, while asking how much of it to delete. */
  const [deleting, setDeleting] = useState<Task | null>(null);

  const usualLength = useSetting('usualLength');
  // With a task selected, a tap beside it just lets go of it.
  const onTapEmpty = useCallback(
    (minute: number) => (selectedId ? select(null) : onNew(startAt(minute, usualLength))),
    [selectedId, onNew, usualLength],
  );
  const onEdit = useCallback(
    (task: Task) => {
      select(task.id);
      onOpen(task);
    },
    [onOpen],
  );
  const onDelete = useCallback(
    (task: Task) => {
      tick();
      const { routine } = task;
      // A day that was moved, or outlived its rule, has no following days to ask about.
      if (routine?.date === date && store.routine(routine.id, date)) return setDeleting(task);
      select(null);
      onRemove(task);
    },
    [date, onRemove, store],
  );

  return { selectedId, select, deleting, setDeleting, onTapEmpty, onEdit, onDelete };
}
