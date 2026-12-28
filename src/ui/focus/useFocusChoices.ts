import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef } from 'react';
import { Vibration } from 'react-native';
import { playTimeUp } from '../../../modules/sounds';
import { secondsSinceMidnight } from '../../domain/focus';
import type { Task } from '../../domain/task';
import { getSettings, useSetting } from '../settings/useSettings';

const TAG = 'focus';
/** Two short buzzes, with the waits before each. In milliseconds. */
const BUZZ = [0, 220, 140, 220];
/** Coming back to the app long after the end shouldn't set anything off. */
const STILL_NEWS_SECONDS = 5;

/** What people chose for the focus view: a screen that stays on, and a nudge at the end. */
export function useFocusChoices(task: Task, over: boolean) {
  const keepAwake = useSetting('keepAwake');
  // Once the time is up the phone may sleep again, in case nobody is there.
  const awake = keepAwake && !over && !task.done;
  useEffect(() => {
    if (!awake) return;
    activateKeepAwakeAsync(TAG).catch(console.error);
    return () => {
      deactivateKeepAwake(TAG).catch(console.error);
    };
  }, [awake]);

  const wasOver = useRef(over);
  useEffect(() => {
    const justEnded = over && !wasOver.current && !task.done;
    wasOver.current = over;
    const late = secondsSinceMidnight(new Date()) - (task.start + task.duration) * 60;
    if (!justEnded || late > STILL_NEWS_SECONDS) return;
    const { timeUp } = getSettings();
    if (timeUp === 'vibrate') Vibration.vibrate(BUZZ);
    if (timeUp === 'sound') playTimeUp();
  }, [over, task]);
}
