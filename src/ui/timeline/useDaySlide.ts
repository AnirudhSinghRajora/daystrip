import { useCallback, useLayoutEffect, useRef } from 'react';
import { useWindowDimensions } from 'react-native';
import { usePanGesture } from 'react-native-gesture-handler';
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { addDays, daysBetween, type LocalDate } from '../../domain/day';
import { clamp } from '../../domain/time';
import { SPRING } from '../theme';

/** How far a slow swipe has to go, as a share of the screen. A flick can be shorter. */
const ENOUGH = 0.22;
const FLICK_SECONDS = 0.16;
/** Tasks have faded out completely this far from their place. */
const GONE = 0.5;
const LEAVE = { duration: 110, easing: Easing.in(Easing.quad) };
const ARRIVE = { duration: 260, easing: Easing.out(Easing.cubic) };

/**
 * Changes the day by sliding its tasks away and the next day's in. The ruler stays
 * put, because the hours are the same every day.
 */
export function useDaySlide(date: LocalDate, show: (date: LocalDate) => void) {
  const { width } = useWindowDimensions();
  /** Where the tasks are, in screen widths from their place. */
  const slide = useSharedValue(0);
  const pull = useSharedValue(0);
  const speed = useSharedValue(0);
  const pulling = useSharedValue(false);

  // The new day comes in from the side it lies on.
  const previous = useRef(date);
  useLayoutEffect(() => {
    const days = daysBetween(previous.current, date);
    previous.current = date;
    if (days === 0) return;
    slide.value = Math.sign(days) * GONE;
    slide.value = withTiming(0, ARRIVE);
  }, [date, slide]);

  const goTo = useCallback(
    (next: LocalDate) => {
      const days = daysBetween(previous.current, next);
      if (days === 0) return;
      // The next day is prepared while this one leaves, so there is no pause in between.
      slide.value = withTiming(-Math.sign(days) * GONE, LEAVE);
      show(next);
    },
    [show, slide],
  );
  const step = useCallback((days: number) => show(addDays(previous.current, days)), [show]);

  const swipe = usePanGesture({
    activeOffsetX: [-18, 18],
    failOffsetY: [-12, 12],
    onActivate: () => {
      'worklet';
      pulling.value = true;
      pull.value = 0;
      speed.value = 0;
    },
    onUpdate: (event) => {
      'worklet';
      pull.value = event.translationX / width;
      speed.value = event.velocityX / width;
      slide.value = clamp(pull.value, -GONE, GONE);
    },
    onFinalize: () => {
      'worklet';
      if (!pulling.value) return;
      pulling.value = false;
      const reach = pull.value + speed.value * FLICK_SECONDS;
      // A flick back towards the start means the swipe was called off.
      if (Math.abs(reach) < ENOUGH || reach * pull.value < 0) {
        slide.value = withSpring(0, SPRING);
        return;
      }
      const days = reach < 0 ? 1 : -1;
      slide.value = withTiming(-days * GONE, LEAVE);
      scheduleOnRN(step, days);
    },
  });

  const slideStyle = useAnimatedStyle(() => ({
    opacity: 1 - Math.min(Math.abs(slide.value) / GONE, 1),
    transform: [{ translateX: slide.value * width }],
  }));

  return { swipe, slideStyle, goTo };
}
