import { requireOptionalNativeModule } from 'expo';

const native = requireOptionalNativeModule<{ playDone: () => void }>('DaystripSounds');

/**
 * A short chime for a completed task. It stays quiet when the phone is on silent
 * or vibrate, and leaves any music playing.
 */
export function playDone() {
  native?.playDone();
}
