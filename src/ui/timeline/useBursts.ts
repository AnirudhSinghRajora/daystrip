import { useCallback, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { getSettings } from '../settings/useSettings';

export interface Burst {
  id: number;
  x: number;
  y: number;
}

/** Confetti on screen now. Several can overlap when tasks are completed quickly. */
export function useBursts() {
  const calm = useReducedMotion();
  const nextId = useRef(0);
  const [bursts, setBursts] = useState<Burst[]>([]);

  const burst = useCallback(
    (x: number, y: number) => {
      if (calm || !getSettings().confetti) return;
      nextId.current += 1;
      const id = nextId.current;
      setBursts((current) => [...current, { id, x, y }]);
    },
    [calm],
  );
  const endBurst = useCallback((id: number) => {
    setBursts((current) => current.filter((item) => item.id !== id));
  }, []);

  return { bursts, burst, endBurst };
}
