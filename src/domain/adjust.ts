import { clamp, DAY_MINUTES } from './time.ts';

/** Moves and resizes land on five-minute steps. */
export const STEP = 5;

export interface Times {
  start: number;
  duration: number;
}

/** What is being dragged: the whole task, or just one end of it. */
export type Grip = 'whole' | 'start' | 'end';

/** Follows a finger exactly, inside the day and never shorter than one step. */
export function dragFreely({ start, duration }: Times, grip: Grip, minutes: number): Times {
  'worklet';
  const end = start + duration;
  if (grip === 'whole') {
    return { start: clamp(start + minutes, 0, DAY_MINUTES - duration), duration };
  }
  if (grip === 'end') {
    return { start, duration: clamp(duration + minutes, STEP, DAY_MINUTES - start) };
  }
  const next = clamp(start + minutes, 0, end - STEP);
  return { start: next, duration: end - next };
}

/** The same, landing on a step. The end that isn't dragged stays exactly where it was. */
export function dragInSteps(times: Times, grip: Grip, minutes: number): Times {
  'worklet';
  const dragged = grip === 'end' ? times.start + times.duration : times.start;
  const target = Math.round((dragged + minutes) / STEP) * STEP;
  return dragFreely(times, grip, target - dragged);
}

export type Nudge = 'earlier' | 'later' | 'shorter' | 'longer';

/** One step, for buttons and screen readers. */
export function nudge(times: Times, direction: Nudge): Times {
  switch (direction) {
    case 'earlier':
      return dragInSteps(times, 'whole', -STEP);
    case 'later':
      return dragInSteps(times, 'whole', STEP);
    case 'shorter':
      return dragInSteps(times, 'end', -STEP);
    case 'longer':
      return dragInSteps(times, 'end', STEP);
  }
}
