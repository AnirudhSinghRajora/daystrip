import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import type { VibrationKey } from '../domain/settings';
import { getSettings } from './settings/useSettings';

const { AndroidHaptics, ImpactFeedbackStyle, NotificationFeedbackType } = Haptics;

/** Each kind can be turned off on its own in the settings. */
const play =
  (kind: VibrationKey, android: Haptics.AndroidHaptics, ios: () => Promise<void>) => () => {
    const settings = getSettings();
    if (!settings.vibrate || !settings[kind]) return;
    const effect = Platform.OS === 'android' ? Haptics.performAndroidHapticsAsync(android) : ios();
    // Haptics are a nicety. A phone without them is fine.
    effect.catch(() => {});
  };

const { Segment_Frequent_Tick, Long_Press, Gesture_End, Confirm } = AndroidHaptics;

/** A button was tapped or an option picked. */
export const tick = play('vibrateTap', Segment_Frequent_Tick, () => Haptics.selectionAsync());

/** One more step passed during a drag. */
export const step = play('vibrateStep', Segment_Frequent_Tick, () => Haptics.selectionAsync());

/** Picked up, ready to drag. */
export const lift = play('vibrateLift', Long_Press, () =>
  Haptics.impactAsync(ImpactFeedbackStyle.Medium),
);

/** Something landed in place. */
export const settle = play('vibrateSettle', Gesture_End, () =>
  Haptics.impactAsync(ImpactFeedbackStyle.Soft),
);

/** A task was completed. */
export const celebrate = play('vibrateDone', Confirm, () =>
  Haptics.notificationAsync(NotificationFeedbackType.Success),
);
