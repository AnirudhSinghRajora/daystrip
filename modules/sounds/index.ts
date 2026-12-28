import { requireOptionalNativeModule } from 'expo';

const native = requireOptionalNativeModule<{
  playDone: () => void;
  playTimeUp: () => void;
}>('DaystripSounds');

/**
 * A short chime for a completed task. It stays quiet when the phone is on silent
 * or vibrate, and leaves any music playing.
 */
export function playDone() {
  native?.playDone();
}

/** Two soft notes for a task that ran out of time in the focus view. Quiet when the phone is. */
export function playTimeUp() {
  native?.playTimeUp();
}
