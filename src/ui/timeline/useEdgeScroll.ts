import { useCallback } from 'react';
import type Animated from 'react-native-reanimated';
import {
  type AnimatedRef,
  measure,
  scrollTo,
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';
import { clamp } from '../../domain/time';

/** How close to the top or bottom a finger must be to start scrolling. */
export const EDGE_ZONE = 90;
/** Points per second, right at the edge. */
const TOP_SPEED = 800;

/** Scrolls the timeline while something is dragged near its top or bottom. */
export function useEdgeScroll(scrollRef: AnimatedRef<Animated.ScrollView>, contentHeight: number) {
  /** Height of the finger on the screen, or -1 once it lifts. */
  const fingerY = useSharedValue(-1);
  /**
   * The scroll position during a drag. The dragged block follows this and not the
   * reported position, which arrives a frame late and would make the block shake.
   */
  const dragScroll = useSharedValue(0);

  const frame = useFrameCallback(({ timeSincePreviousFrame }) => {
    // Stops at once. Waiting for React to turn this off would scroll a little further.
    if (fingerY.value < 0) return;
    const box = measure(scrollRef);
    if (!box || !timeSincePreviousFrame) return;
    const above = box.pageY + EDGE_ZONE - fingerY.value;
    const below = fingerY.value - (box.pageY + box.height - EDGE_ZONE);
    const push = clamp((above > 0 ? -above : Math.max(below, 0)) / EDGE_ZONE, -1, 1);
    if (push === 0) return;
    // Squared, so it starts gently and is easy to control.
    const speed = push * Math.abs(push) * TOP_SPEED;
    const end = Math.max(0, contentHeight - box.height);
    const next = clamp(dragScroll.value + (speed * timeSincePreviousFrame) / 1000, 0, end);
    if (next === dragScroll.value) return;
    dragScroll.value = next;
    scrollTo(scrollRef, 0, next, false);
  }, false);

  // Off except while dragging. A frame callback left running would drain the battery.
  const setEdgeScroll = useCallback((on: boolean) => frame.setActive(on), [frame]);
  return { fingerY, dragScroll, setEdgeScroll };
}
