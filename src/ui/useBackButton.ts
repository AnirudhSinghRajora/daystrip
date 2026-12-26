import { useEffect } from 'react';
import { BackHandler } from 'react-native';

/** Closes something with Android's back button. Null leaves the button to the phone. */
export function useBackButton(close: (() => void) | null) {
  useEffect(() => {
    if (!close) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => back.remove();
  }, [close]);
}
