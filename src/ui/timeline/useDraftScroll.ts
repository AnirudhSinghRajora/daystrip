import { useEffect, useRef, useState } from 'react';
import type Animated from 'react-native-reanimated';
import type { AnimatedRef } from 'react-native-reanimated';
import type { Metrics } from './useMetrics';

/** Space above a new block, once scrolled into view over the add sheet. */
const OFFSET = 20;
/** Longer than the scroll back takes. */
const SETTLE_MS = 400;

interface Options {
  /** Start of the task being added, if there is one. */
  start: number | undefined;
  metrics: Metrics;
  bottomInset: number;
  scrollRef: AnimatedRef<Animated.ScrollView>;
}

/**
 * Keeps the task being added in view above the sheet. Late tasks need room to
 * scroll past the end of the day, so this lends some while the sheet is open.
 */
export function useDraftScroll({ start, metrics, bottomInset, scrollRef }: Options) {
  const { perMinute, dayHeight } = metrics;
  const viewport = useRef(0);
  const target = useRef(0);
  const adding = start !== undefined;
  const [lent, setLent] = useState(false);
  if (adding && !lent) setLent(true);

  useEffect(() => {
    if (start === undefined) return;
    target.current = Math.max(0, start * perMinute - OFFSET);
    scrollRef.current?.scrollTo({ y: target.current });
  }, [start, perMinute, scrollRef]);

  useEffect(() => {
    if (adding || !lent) return;
    // Glide back to the end of the day first. Removing the room at once would jump.
    const end = Math.max(0, dayHeight + bottomInset - viewport.current);
    if (target.current > end) scrollRef.current?.scrollTo({ y: end });
    const timer = setTimeout(() => setLent(false), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [adding, lent, dayHeight, bottomInset, scrollRef]);

  const onViewport = (height: number) => {
    viewport.current = height;
  };
  // Once lent, the room is a full screen, which is always enough.
  return {
    paddingBottom: lent ? Math.max(viewport.current, bottomInset) : bottomInset,
    onViewport,
  };
}
