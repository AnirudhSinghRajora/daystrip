import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { Easing, type SharedValue, useSharedValue, withTiming } from 'react-native-reanimated';
import { secondsLeft, secondsSinceMidnight, shownSeconds } from '../../domain/focus';
import type { Task } from '../../domain/task';

/** Steps smaller than this share of the task are too small to see, so they aren't animated. */
const VISIBLE_STEP = 0.0015;
const EASE = { duration: 320, easing: Easing.out(Easing.quad) };

const leftNow = (task: Task) => secondsLeft(task, secondsSinceMidnight(new Date()));

/**
 * The time left, from the clock rather than by counting, so leaving the app can't make it
 * wrong. It moves once a second, because redrawing every frame for an hour drains a battery.
 */
export function useCountdown(task: Task): { shown: number; share: SharedValue<number> } {
  const whole = task.duration * 60;
  const [shown, setShown] = useState(() => shownSeconds(leftNow(task)));
  const share = useSharedValue(leftNow(task) / whole);
  const last = useRef(leftNow(task) / whole);

  useEffect(() => {
    if (task.done) return;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      clearTimeout(timer);
      const left = leftNow(task);
      const next = left / whole;
      const visible = Math.abs(next - last.current) > VISIBLE_STEP;
      last.current = next;
      share.value = visible ? withTiming(next, EASE) : next;
      setShown(shownSeconds(left));
      if (left > 0) timer = setTimeout(step, 1000 - new Date().getMilliseconds());
    };
    step();
    // Timers pause while the app is in the background.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') step();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [task, whole, share]);

  return { shown, share };
}
