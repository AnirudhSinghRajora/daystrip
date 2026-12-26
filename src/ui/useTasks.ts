import { useCallback, useReducer } from 'react';
import { playDone } from '../../modules/sounds';
import type { Times } from '../domain/adjust';
import { type NewTask, updateTasks } from '../domain/taskList';
import { celebrate, settle, tick } from './haptics';
import { sampleDay } from './sampleDay';

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function useTasks() {
  const [tasks, dispatch] = useReducer(updateTasks, sampleDay);

  const add = useCallback((task: NewTask) => {
    settle();
    dispatch({ type: 'add', id: newId(), task });
  }, []);

  const toggleDone = useCallback((id: string, wasDone: boolean) => {
    if (wasDone) {
      tick();
    } else {
      celebrate();
      playDone();
    }
    dispatch({ type: 'toggleDone', id });
  }, []);

  const reschedule = useCallback((id: string, times: Times) => {
    dispatch({ type: 'reschedule', id, times });
  }, []);

  return { tasks, add, toggleDone, reschedule };
}
