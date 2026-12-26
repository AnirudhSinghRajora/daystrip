import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { clamp, DAY_MINUTES } from '../../domain/time';

const HOUR_HEIGHT = 96;
const GUTTER = 58;
const MARGIN = 14;
const INSET = 5;

/** Text inside the timeline grows up to this much. The timeline grows to match. */
export const MAX_TEXT_SCALE = 1.5;

export interface Metrics {
  /** How much bigger than normal the text is. Use it for icons and fixed heights. */
  scale: number;
  perMinute: number;
  dayHeight: number;
  /** Space for hour labels, left of the ribbon. */
  gutter: number;
  margin: number;
  /** Gap between the ribbon's edge and the blocks on it. */
  inset: number;
  /** Width available to blocks. */
  track: number;
}

export function useMetrics(): Metrics {
  const { width, fontScale } = useWindowDimensions();
  return useMemo(() => {
    const scale = clamp(fontScale, 1, MAX_TEXT_SCALE);
    const perMinute = (HOUR_HEIGHT * scale) / 60;
    const gutter = GUTTER * scale;
    return {
      scale,
      perMinute,
      dayHeight: perMinute * DAY_MINUTES,
      gutter,
      margin: MARGIN,
      inset: INSET,
      track: width - gutter - MARGIN - INSET * 2,
    };
  }, [width, fontScale]);
}
