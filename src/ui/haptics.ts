import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const { AndroidHaptics, ImpactFeedbackStyle, NotificationFeedbackType } = Haptics;

const play = (android: Haptics.AndroidHaptics, ios: () => Promise<void>) => () => {
  const effect = Platform.OS === 'android' ? Haptics.performAndroidHapticsAsync(android) : ios();
  // Haptics are a nicety. A phone without them is fine.
  effect.catch(() => {});
};

/** A light tick, for each step passed or option picked. */
export const tick = play(AndroidHaptics.Segment_Frequent_Tick, () => Haptics.selectionAsync());

/** Something landed in place. */
export const settle = play(AndroidHaptics.Gesture_End, () =>
  Haptics.impactAsync(ImpactFeedbackStyle.Soft),
);

/** A task was completed. */
export const celebrate = play(AndroidHaptics.Confirm, () =>
  Haptics.notificationAsync(NotificationFeedbackType.Success),
);
