import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { type Theme, type } from '../theme';
import type { TimeFormat } from '../useTimeFormat';
import { MAX_TEXT_SCALE, type Metrics } from './useMetrics';

/** Every half hour, leaving out midnight at both ends. */
const MARKS = Array.from({ length: 47 }, (_, index) => (index + 1) * 30);
/** Leaves out a label this many minutes from one that would cover it. */
export const CLEARANCE = 14;
const LABEL_HEIGHT = 20;

interface Props {
  /** Times with a label of their own, such as the current time. */
  taken: number[];
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
}

export function HourLabels({ taken, metrics, format, theme }: Props) {
  const height = LABEL_HEIGHT * metrics.scale;
  // Formatting a time is slow, and this redraws on every step of a drag.
  const marks = useMemo(
    () =>
      MARKS.map((mark) => ({
        mark,
        text: mark % 60 === 0 ? format.hour(mark / 60) : format.bare(mark),
      })),
    [format],
  );
  // Screen readers get the times from each task, so loose labels would be noise.
  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {marks
        .filter(({ mark }) => taken.every((time) => Math.abs(mark - time) >= CLEARANCE))
        .map(({ mark, text }) => (
          <View
            key={mark}
            style={[
              styles.label,
              { top: mark * metrics.perMinute - height / 2, height, width: metrics.gutter - 9 },
            ]}
          >
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={MAX_TEXT_SCALE}
              style={[type.small, mark % 60 !== 0 && styles.half, { color: theme.muted }]}
            >
              {text}
            </Text>
          </View>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  half: { fontSize: 11 },
  label: {
    position: 'absolute',
    alignItems: 'flex-end',
    justifyContent: 'center',
    overflow: 'visible',
  },
});
