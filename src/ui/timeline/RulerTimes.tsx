import { StyleSheet, Text, View } from 'react-native';
import type { Times } from '../../domain/adjust';
import type { TaskColor } from '../../domain/task';
import { type Theme, type } from '../theme';
import type { TimeFormat } from '../useTimeFormat';
import { MAX_TEXT_SCALE, type Metrics } from './useMetrics';

const HEIGHT = 24;

interface Props {
  color: TaskColor;
  times: Times;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
}

/** Exact times on the ruler, at both ends of the row it fills. For a selected or dragged task. */
export function RulerTimes({ color, times, metrics, format, theme }: Props) {
  const height = HEIGHT * metrics.scale;
  // Short tasks would put one label on top of the other.
  const push = Math.max(height + 2 - times.duration * metrics.perMinute, 0);
  const label = (minutes: number, edge: { top: number } | { bottom: number }) => (
    <View
      style={[
        styles.pill,
        {
          ...edge,
          height,
          width: metrics.gutter - 7,
          backgroundColor: theme.blocks[color],
        },
      ]}
    >
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={MAX_TEXT_SCALE}
        style={[type.label, { color: theme.blockInk }]}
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
      {label(times.start, { top: -height / 2 })}
      {label(times.start + times.duration, { bottom: -height / 2 - push })}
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
