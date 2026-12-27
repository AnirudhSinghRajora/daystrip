import { useCallback, useEffect, useRef, useState } from 'react';
import { nativeFiles } from '../../../modules/files';
import { type Backup, readBackup, type TaskStore, writeBackup } from '../../data';
import { toLocalDate } from '../../domain/day';
import type { Everything } from '../../domain/everything';
import { strings } from '../../strings';
import { settle } from '../haptics';
import type { Commit } from '../useTasks';

const text = strings.backup;

/** False where this phone can't choose files yet. */
export const canBackUp = nativeFiles !== null;

/** What a backup holds, in words, or nothing if empty. Ended routines are only history. */
export function contentsOf({ tasks, routines, inbox }: Everything): string {
  const today = toLocalDate(new Date());
  const repeating = routines.filter(({ until }) => until === null || until >= today);
  return text.contents(tasks.length, repeating.length, inbox.length);
}

interface Options {
  open: boolean;
  store: TaskStore;
  /** Saves a change to any day and the inbox. */
  commit: Commit;
  onRestored: (everything: Everything) => void;
}

export function useBackup({ open, store, commit, onRestored }: Options) {
  /** How the last thing went. */
  const [message, setMessage] = useState<string | null>(null);
  /** A backup that was opened, until it is restored or not. */
  const [found, setFound] = useState<Backup | null>(null);
  useEffect(() => {
    if (!open) return;
    setMessage(null);
    setFound(null);
  }, [open]);

  // A second tap must not open the phone's file screen twice.
  const waiting = useRef(false);
  const run = useCallback(async (work: () => Promise<string | null>, failed: string) => {
    if (waiting.current) return;
    waiting.current = true;
    try {
      setMessage(await work());
    } catch (error) {
      console.warn(error);
      setMessage(failed);
    } finally {
      waiting.current = false;
    }
  }, []);

  const save = useCallback(
    () =>
      run(async () => {
        const saved = toLocalDate(new Date());
        const file = writeBackup({ saved, everything: store.everything() });
        const done = await nativeFiles?.save(`daystrip-${saved}.json`, file);
        if (!done) return null;
        settle();
        return text.saved;
      }, text.notSaved),
    [run, store],
  );

  const choose = useCallback(
    () =>
      run(async () => {
        const file = await nativeFiles?.open();
        if (file == null) return null;
        const backup = readBackup(file);
        if (typeof backup === 'string') return text.unreadable[backup];
        setFound(backup);
        return null;
      }, text.notOpened),
    [run],
  );

  const restore = useCallback(() => {
    if (!found) return;
    const before = store.everything();
    commit(() => store.replaceEverything(found.everything), {
      message: text.restored,
      undo: () => store.replaceEverything(before),
    });
    onRestored(found.everything);
  }, [found, store, commit, onRestored]);

  const cancel = useCallback(() => setFound(null), []);

  return { message, found, save, choose, restore, cancel };
}
