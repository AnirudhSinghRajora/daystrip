import { useCallback, useEffect } from 'react';
import { type LayoutChangeEvent, useWindowDimensions } from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Until the sheet has been measured. */
const TYPICAL_HEIGHT = 460;
const PADDING = 16;
/** Left free above the tallest sheet. */
const TOP_GAP = 8;
/** Close enough for the first time. After that the real height is known. */
const TYPICAL_KEYBOARD = 0.4;

/** Settle down if no keyboard comes, such as with a hardware one. */
const giveUp = () => withDelay(1500, withTiming(0, { duration: 200 }));

/**
 * Slides a sheet up, together with the keyboard if it opens for `typing`.
 *
 * Some phones (seen on Xiaomi, Android 16) say nothing about the keyboard until it
 * is fully open, so a sheet that only follows it gets covered first. This one rises
 * straight to where the keyboard is expected to end, then follows the real thing.
 *
 * It never grows past the top of the screen. A `ScrollView` inside gives way first.
 */
export function useSheetMotion(open: boolean, typing: boolean, bottomInset: number) {
  const keyboard = useReanimatedKeyboardAnimation();
  const { height: screen } = useWindowDimensions();
  const highest = useSafeAreaInsets().top + TOP_GAP;
  const shown = useSharedValue(0);
  const travel = useSharedValue(TYPICAL_HEIGHT);
  const expected = useSharedValue(screen * TYPICAL_KEYBOARD);
  const expecting = useSharedValue(0);

  useEffect(() => {
    if (open) {
      shown.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.cubic) });
      if (typing) {
        expecting.value = 1;
        expecting.value = giveUp();
      }
    } else {
      shown.value = withTiming(0, { duration: 220, easing: Easing.in(Easing.quad) });
      expecting.value = withTiming(0, { duration: 220 });
    }
  }, [open, typing, shown, expecting]);

  useAnimatedReaction(
    () => (keyboard.progress.value === 1 ? -keyboard.height.value : 0),
    (height) => {
      if (height > 0) expected.value = height;
    },
  );

  const sheet = useAnimatedStyle(() => {
    const lift = Math.max(-keyboard.height.value, expected.value * shown.value * expecting.value);
    const resting = 1 - Math.min(lift / expected.value, 1);
    return {
      transform: [{ translateY: (1 - shown.value) * travel.value - lift }],
      paddingBottom: PADDING + bottomInset * resting,
      maxHeight: screen - highest - lift,
    };
  });
  const backdrop = useAnimatedStyle(() => ({ opacity: shown.value * 0.32 }));

  /** For when the keyboard is about to open and the sheet is already up. */
  const expectKeyboard = useCallback(() => {
    if (shown.value < 1) return;
    expecting.value = withSequence(withTiming(1, { duration: 250 }), giveUp());
  }, [shown, expecting]);

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      travel.value = event.nativeEvent.layout.height;
    },
    [travel],
  );

  return { sheet, backdrop, expectKeyboard, onLayout };
}
