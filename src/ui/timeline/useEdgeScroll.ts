import { useCallback } from 'react';
import type Animated from 'react-native-reanimated';
import {
  type AnimatedRef,
  measure,
  type SharedValue,
  scrollTo,
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';
import { clamp } from '../../domain/time';

/** How close to the top or bottom a finger must be to start scrolling. */
const ZONE = 90;
/** Points per second, right at the edge. */
const TOP_SPEED = 700;

/** Scrolls the timeline while something is dragged near its top or bottom. */
export function useEdgeScroll(
  scrollRef: AnimatedRef<Animated.ScrollView>,
  scrollY: SharedValue<number>,
  contentHeight: number,
) {
  /** Height of the finger on the screen. */
  const fingerY = useSharedValue(0);

  const frame = useFrameCallback(({ timeSincePreviousFrame }) => {
    const box = measure(scrollRef);
    if (!box || !timeSincePreviousFrame) return;
    const above = box.pageY + ZONE - fingerY.value;
    const below = fingerY.value - (box.pageY + box.height - ZONE);
    const push = above > 0 ? -above : Math.max(below, 0);
    if (push === 0) return;
    const speed = clamp(push / ZONE, -1, 1) * TOP_SPEED;
    const end = Math.max(0, contentHeight - box.height);
    const next = clamp(scrollY.value + (speed * timeSincePreviousFrame) / 1000, 0, end);
    scrollTo(scrollRef, 0, next, false);
  }, false);

  // Off except while dragging. A frame callback left running would drain the battery.
  const setEdgeScroll = useCallback((on: boolean) => frame.setActive(on), [frame]);
  return { fingerY, setEdgeScroll };
}
