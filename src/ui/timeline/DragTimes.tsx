import { StyleSheet, Text, View } from 'react-native';
import type { Times } from '../../domain/adjust';
import { type Theme, type } from '../theme';
import type { TimeFormat } from '../useTimeFormat';
import { MAX_TEXT_SCALE, type Metrics } from './useMetrics';

const HEIGHT = 24;

interface Props {
  times: Times;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
}

/** Exact start and end times on the ruler, while a task is dragged. */
export function DragTimes({ times, metrics, format, theme }: Props) {
  const height = HEIGHT * metrics.scale;
  const start = times.start * metrics.perMinute;
  // Short tasks would put one label on top of the other.
  const end = Math.max(start + times.duration * metrics.perMinute, start + height + 2);
  const label = (minutes: number, y: number) => (
    <View
      style={[
        styles.pill,
        { top: y - height / 2, height, width: metrics.gutter - 7, backgroundColor: theme.ink },
      ]}
    >
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={MAX_TEXT_SCALE}
        style={[type.label, { color: theme.ribbon }]}
      >
        {format.bare(minutes)}
      </Text>
    </View>
  );
  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {label(times.start, start)}
      {label(times.start + times.duration, end)}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    position: 'absolute',
    left: 4,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
