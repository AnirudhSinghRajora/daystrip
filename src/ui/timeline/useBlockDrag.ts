import { useEffect } from 'react';
import { useExclusiveGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { dragFreely, dragInSteps, type Grip, type Times } from '../../domain/adjust';
import { SPRING, TAP_SLOP } from '../theme';
import { MIN_HEIGHT } from './blockGeometry';
import type { Lifted } from './LiftedBlock';
import type { Metrics } from './useMetrics';

export const LONG_PRESS_MS = 220;

interface Box {
  left: number;
  width: number;
}

interface Options {
  times: Times;
  box: Box;
  metrics: Metrics;
  lifted: Lifted;
  selected: boolean;
  scrollY: SharedValue<number>;
  /** The scroll position while dragging. See useEdgeScroll. */
  dragScroll: SharedValue<number>;
  fingerY: SharedValue<number>;
  onTap: () => void;
  onGrab: (grip: Grip) => void;
  /** Runs each time the drag reaches a new step. */
  onStep: (times: Times) => void;
  onRelease: (times: Times) => void;
}

/**
 * Moves and resizes one block. The finger is followed on the UI thread, and React
 * hears only about each five-minute step.
 */
export function useBlockDrag(options: Options) {
  const { times, box, metrics, lifted, selected, scrollY, dragScroll, fingerY } = options;
  const { onTap, onGrab, onStep, onRelease } = options;
  const { start, duration } = times;
  const { perMinute } = metrics;

  // In minutes. Between steps while a finger is down, on one otherwise.
  const from = useSharedValue(start);
  const length = useSharedValue(duration);
  const left = useSharedValue(box.left);
  const width = useSharedValue(box.width);

  const grip = useSharedValue<Grip | null>(null);
  const origin = useSharedValue(times);
  const landing = useSharedValue(times);
  const moved = useSharedValue(0);
  const scrollAtGrab = useSharedValue(0);
  const lift = useSharedValue(0);

  useEffect(() => {
    from.value = withSpring(start, SPRING);
    length.value = withSpring(duration, SPRING);
  }, [start, duration, from, length]);

  useEffect(() => {
    left.value = withSpring(box.left, SPRING);
    width.value = withSpring(box.width, SPRING);
  }, [box.left, box.width, left, width]);

  useAnimatedReaction(
    // Counts scrolling too, so the block stays under a still finger near the edge.
    () => (grip.value ? (moved.value + dragScroll.value - scrollAtGrab.value) / perMinute : null),
    (minutes) => {
      if (minutes === null || !grip.value) return;
      const free = dragFreely(origin.value, grip.value, minutes);
      from.value = free.start;
      length.value = free.duration;
      const height = Math.max(free.duration * perMinute, MIN_HEIGHT) - 2;
      const top = free.start * perMinute - dragScroll.value;
      lifted.y.value = grip.value === 'end' ? top + height : top;
      lifted.height.value = height;
      const next = dragInSteps(origin.value, grip.value, minutes);
      if (next.start === landing.value.start && next.duration === landing.value.duration) return;
      landing.value = next;
      scheduleOnRN(onStep, next);
    },
  );

  const handlers = (part: Grip) => ({
    onActivate: (event: { absoluteY: number }) => {
      'worklet';
      origin.value = { start, duration };
      landing.value = { start, duration };
      dragScroll.value = scrollY.value;
      scrollAtGrab.value = scrollY.value;
      moved.value = 0;
      fingerY.value = event.absoluteY;
      grip.value = part;
      lift.value = withSpring(1, SPRING);
      scheduleOnRN(onGrab, part);
    },
    onUpdate: (event: { translationY: number; absoluteY: number }) => {
      'worklet';
      moved.value = event.translationY;
      fingerY.value = event.absoluteY;
    },
    onFinalize: () => {
      'worklet';
      if (!grip.value) return;
      grip.value = null;
      fingerY.value = -1;
      lifted.shown.value = 0;
      lift.value = withSpring(0, SPRING);
      from.value = withSpring(landing.value.start, SPRING);
      length.value = withSpring(landing.value.duration, SPRING);
      scheduleOnRN(onRelease, landing.value);
    },
  });

  // Written out in full, because the worklets compiler can't follow a spread here.
  const whole = handlers('whole');
  const move = usePanGesture({
    activateAfterLongPress: LONG_PRESS_MS,
    onActivate: whole.onActivate,
    onUpdate: whole.onUpdate,
    onFinalize: whole.onFinalize,
  });
  const tap = useTapGesture({
    maxDistance: TAP_SLOP,
    maxDuration: LONG_PRESS_MS,
    onActivate: () => {
      'worklet';
      scheduleOnRN(onTap);
    },
  });
  const body = useExclusiveGestures(move, tap);
  // The handles come first, or resting on one before pulling would move the whole block.
  const startGrip = handlers('start');
  const startHandle = usePanGesture({
    enabled: selected,
    minDistance: 1,
    block: move,
    onActivate: startGrip.onActivate,
    onUpdate: startGrip.onUpdate,
    onFinalize: startGrip.onFinalize,
  });
  const endGrip = handlers('end');
  const endHandle = usePanGesture({
    enabled: selected,
    minDistance: 1,
    block: move,
    onActivate: endGrip.onActivate,
    onUpdate: endGrip.onUpdate,
    onFinalize: endGrip.onFinalize,
  });

  // Position and size are kept apart, so moving a block doesn't lay it out again.
  const place = useAnimatedStyle(() => ({
    zIndex: grip.value || lift.value > 0.01 ? 20 : selected ? 10 : 1,
    transform: [
      { translateX: left.value },
      { translateY: from.value * perMinute },
      { scale: 1 + lift.value * 0.02 },
    ],
  }));
  const size = useAnimatedStyle(() => ({
    width: width.value,
    height: Math.max(length.value * perMinute, MIN_HEIGHT) - 2,
  }));

  // Gives way to the lifted copy.
  const hidden = useAnimatedStyle(() => ({
    opacity: grip.value && lifted.shown.value ? 0 : 1,
  }));

  return { body, startHandle, endHandle, place, size, hidden };
}
