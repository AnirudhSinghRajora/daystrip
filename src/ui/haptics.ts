import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const ignore = () => {};

/** A light tick, for each step passed while dragging. */
export function tick() {
  if (Platform.OS === 'android') {
    Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Segment_Frequent_Tick).catch(ignore);
  } else {
    Haptics.selectionAsync().catch(ignore);
  }
}
