import { useCallback, useMemo, useState } from 'react';
import { useExclusiveGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import type Animated from 'react-native-reanimated';
import {
  type AnimatedRef,
  measure,
  type SharedValue,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { dragFreely, dragInSteps } from '../../domain/adjust';
import { type InboxTask, planned } from '../../domain/inbox';
import type { Task } from '../../domain/task';
import { lift, step } from '../haptics';
import { TAP_SLOP } from '../theme';
import { MIN_HEIGHT } from '../timeline/blockGeometry';
import type { Lifted } from '../timeline/LiftedBlock';
import { LONG_PRESS_MS } from '../timeline/useBlockDrag';
import { EDGE_ZONE, useEdgeScroll } from '../timeline/useEdgeScroll';
import type { Metrics } from '../timeline/useMetrics';

/** Letting go before moving this far puts the task back. */
const LEAVE = 24;
/** How far down the block the finger holds it, at most. */
const HOLD = 30;
const LAND_MS = 90;

interface Options {
  metrics: Metrics;
  scrollRef: AnimatedRef<Animated.ScrollView>;
  scrollY: SharedValue<number>;
  bottomInset: number;
  /** A task was picked up. The panel gets out of the way. */
  onGrab: () => void;
  onDrop: (item: InboxTask, task: Task) => void;
  onCancel: () => void;
}

/**
 * Carries a task from the inbox onto the timeline. The task floats over the whole
 * screen, because it starts on top of a panel and ends on the day under it.
 */
export function useInboxDrag(options: Options) {
  const { metrics, scrollRef, scrollY, bottomInset, onGrab, onDrop, onCancel } = options;
  const { perMinute, dayHeight } = metrics;
  /** The task being carried, with the times it would land on. */
  const [landing, setLanding] = useState<Task | null>(null);
  const { fingerY, dragScroll, setEdgeScroll } = useEdgeScroll(scrollRef, dayHeight + bottomInset);

  /** Minutes of the task being carried, or 0. */
  const carried = useSharedValue(0);
  const finger = useSharedValue(0);
  const grabbedAt = useSharedValue(0);
  const left = useSharedValue(false);
  const armed = useSharedValue(false);
  const top = useSharedValue(0);
  const bottom = useSharedValue(0);
  const start = useSharedValue(0);
  const y = useSharedValue(0);
  const height = useSharedValue(0);
  const shown = useSharedValue(0);
  const lifted = useMemo<Lifted>(() => ({ y, height, shown }), [y, height, shown]);

  const place = useCallback(
    (duration: number) => {
      'worklet';
      const tall = Math.max(duration * perMinute, MIN_HEIGHT) - 2;
      const above = finger.value - Math.min(tall / 2, HOLD) - top.value;
      const minutes = (above + dragScroll.value) / perMinute;
      const times = { start: 0, duration };
      height.value = tall;
      y.value =
        dragFreely(times, 'whole', minutes).start * perMinute - dragScroll.value + top.value;
      return dragInSteps(times, 'whole', minutes).start;
    },
    [perMinute, finger, top, dragScroll, height, y],
  );

  // Above the reaction, which would otherwise capture it before it exists.
  const onStep = useCallback((next: number) => {
    step();
    setLanding((current) => current && { ...current, start: next });
  }, []);

  useAnimatedReaction(
    // Counts scrolling too, so the block stays under a still finger near the edge.
    () => (carried.value ? finger.value + dragScroll.value : null),
    (moved) => {
      if (moved === null) return;
      const next = place(carried.value);
      if (next === start.value) return;
      start.value = next;
      scheduleOnRN(onStep, next);
    },
  );

  const pickUp = useCallback(
    (item: InboxTask, at: number) => {
      lift();
      setLanding(planned(item, at));
      setEdgeScroll(true);
      onGrab();
    },
    [onGrab, setEdgeScroll],
  );
  const letGo = useCallback(
    (item: InboxTask, at: number | null) => {
      setEdgeScroll(false);
      setLanding(null);
      if (at === null) return onCancel();
      onDrop(item, planned(item, at));
    },
    [onDrop, onCancel, setEdgeScroll],
  );

  // Stays the same object, or every row would redraw at each step.
  const controls = useMemo(
    () => ({
      grab: (item: InboxTask, absoluteY: number) => {
        'worklet';
        const box = measure(scrollRef);
        if (!box) return;
        top.value = box.pageY;
        bottom.value = box.pageY + box.height;
        dragScroll.value = scrollY.value;
        finger.value = absoluteY;
        grabbedAt.value = absoluteY;
        left.value = false;
        armed.value = false;
        start.value = place(item.duration);
        carried.value = item.duration;
        scheduleOnRN(pickUp, item, start.value);
      },
      move: (absoluteY: number) => {
        'worklet';
        if (!carried.value) return;
        finger.value = absoluteY;
        if (Math.abs(absoluteY - grabbedAt.value) > LEAVE) left.value = true;
        // The inbox is at the bottom, where the day would start scrolling straight away.
        if (absoluteY < bottom.value - EDGE_ZONE) armed.value = true;
        fingerY.value = armed.value ? absoluteY : -1;
      },
      release: (item: InboxTask, canceled: boolean) => {
        'worklet';
        if (!carried.value) return;
        carried.value = 0;
        fingerY.value = -1;
        if (canceled || !left.value) return scheduleOnRN(letGo, item, null);
        // Slides onto its step first, so the real block can take over without a jump.
        const rest = start.value * perMinute - dragScroll.value + top.value;
        const at = start.value;
        y.value = withTiming(rest, { duration: LAND_MS }, () => {
          scheduleOnRN(letGo, item, at);
        });
      },
    }),
    [
      scrollRef,
      scrollY,
      perMinute,
      carried,
      finger,
      grabbedAt,
      left,
      armed,
      top,
      bottom,
      start,
      y,
      dragScroll,
      fingerY,
      place,
      pickUp,
      letGo,
    ],
  );

  return { landing, lifted, controls };
}
export type InboxDragControls = ReturnType<typeof useInboxDrag>['controls'];

/** One row's gestures: hold to carry it to the day, or tap. */
export function useRowGestures(item: InboxTask, controls: InboxDragControls, onTap: () => void) {
  const { grab, move, release } = controls;
  const carry = usePanGesture({
    activateAfterLongPress: LONG_PRESS_MS,
    onActivate: (event) => {
      'worklet';
      grab(item, event.absoluteY);
    },
    onUpdate: (event) => {
      'worklet';
      move(event.absoluteY);
    },
    onFinalize: (event) => {
      'worklet';
      release(item, event.canceled);
    },
  });
  const tap = useTapGesture({
    maxDistance: TAP_SLOP,
    maxDuration: LONG_PRESS_MS,
    onActivate: () => {
      'worklet';
      scheduleOnRN(onTap);
    },
  });
  return useExclusiveGestures(carry, tap);
}
