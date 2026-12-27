import { useCallback, useRef } from 'react';
import type Animated from 'react-native-reanimated';
import {
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useDerivedValue,
  useScrollOffset,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { showApp } from '../opening';

/** Where the current time sits on screen when the app opens, from the top. */
const NOW_POSITION = 0.33;
/** Which part of the day is on screen. The app opens with the current time in view. */
export function useDayScroll(perMinute: number, now: number) {
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useScrollOffset(scrollRef);
  const height = useSharedValue(0);
  const visibleFrom = useDerivedValue(() => scrollY.value / perMinute);
  const visibleTo = useDerivedValue(() => (scrollY.value + height.value) / perMinute);

  const opened = useRef(false);
  /** True until the first scroll has happened. */
  const arriving = useSharedValue(true);
  useAnimatedReaction(
    () => arriving.value && scrollY.value > 0,
    (arrived) => {
      if (!arrived) return;
      arriving.value = false;
      scheduleOnRN(showApp);
    },
  );
  const onHeight = useCallback(
    (value: number) => {
      height.value = value;
      if (opened.current) return;
      opened.current = true;
      const y = Math.max(0, now * perMinute - value * NOW_POSITION);
      // Already in place, so no scroll will follow.
      if (y === 0) return showApp();
      requestAnimationFrame(() => scrollRef.current?.scrollTo({ y, animated: false }));
    },
    [height, now, perMinute, scrollRef],
  );

  const onTravel = useCallback(
    (minute: number) => {
      'worklet';
      scrollTo(scrollRef, 0, Math.max(0, minute * perMinute - height.value / 2), false);
    },
    [height, perMinute, scrollRef],
  );

  return { scrollRef, scrollY, visibleFrom, visibleTo, onHeight, onTravel };
}
