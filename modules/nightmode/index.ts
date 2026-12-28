import { requireOptionalNativeModule } from 'expo';

const native = requireOptionalNativeModule<{ set: (mode: string) => void }>('DaystripNightMode');

/**
 * Tells Android to open the app in light or dark, so its opening screen matches. It remembers
 * this while the app is closed. Does nothing before Android 12, or on iOS.
 */
export function setNightMode(mode: 'phone' | 'light' | 'dark') {
  native?.set(mode);
}
