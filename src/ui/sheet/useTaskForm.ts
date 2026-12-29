import { useEffect, useState } from 'react';
import type { LocalDate } from '../../domain/day';
import { iconFor, type PickedIcon } from '../../domain/guessIcon';
import type { InboxTask } from '../../domain/inbox';
import type { Repeat } from '../../domain/routine';
import { tidySteps } from '../../domain/steps';
import { NO_DETAILS, type Task } from '../../domain/task';
import { strings } from '../../strings';
import { getSettings } from '../settings/useSettings';

interface Options {
  open: boolean;
  /** The task as it was saved, or null for a new one. */
  saved: Task | InboxTask | null;
  savedRepeat: Repeat | null;
  date: LocalDate;
}

/** What has been filled in for a task, apart from what the day already shows of it. */
export function useTaskForm({ open, saved, savedRepeat, date }: Options) {
  const [title, setTitle] = useState('');
  const [picked, setPicked] = useState<PickedIcon>(null);
  const [day, setDay] = useState(date);
  const [remind, setRemind] = useState<Task['remind']>(0);
  const [repeat, setRepeat] = useState<Repeat | null>(null);
  const [details, setDetails] = useState(NO_DETAILS);
  // Keeps the last task's icon while the sheet slides away.
  const [before, setBefore] = useState(saved);

  useEffect(() => {
    if (!open) return;
    setBefore(saved);
    setTitle(saved?.title ?? '');
    setPicked(null);
    setDay(date);
    setRemind(saved ? saved.remind : getSettings().usualReminder);
    setRepeat(savedRepeat);
    setDetails(saved ? { note: saved.note, steps: saved.steps } : NO_DETAILS);
  }, [open, saved, savedRepeat, date]);

  const name = title.trim();
  const icon = iconFor(name, before, picked, strings.iconKeywords);
  return {
    title,
    setTitle,
    /** Whether going by the name would give another icon. */
    iconIsChosen: icon !== iconFor(name, null, 'auto', strings.iconKeywords),
    setPicked,
    day,
    setDay,
    repeat,
    setRepeat,
    setRemind,
    details,
    setDetails,
    /** Ready to be saved. */
    values: {
      title: name,
      icon,
      remind,
      note: details.note.trim(),
      steps: tidySteps(details.steps),
    },
  };
}
