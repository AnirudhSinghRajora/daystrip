import { StyleSheet, Text, View } from 'react-native';
import { type Theme, type } from '../theme';
import type { TimeFormat } from '../useTimeFormat';
import { MAX_TEXT_SCALE, type Metrics } from './useMetrics';

const HOURS = Array.from({ length: 23 }, (_, index) => index + 1);
/** Leaves out an hour label that the current-time label would cover. */
const NOW_CLEARANCE = 14;
const LABEL_HEIGHT = 20;

interface Props {
  now: number;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
}

export function HourLabels({ now, metrics, format, theme }: Props) {
  const height = LABEL_HEIGHT * metrics.scale;
  // Screen readers get the times from each task, so 23 loose labels would be noise.
  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {HOURS.filter((hour) => Math.abs(hour * 60 - now) >= NOW_CLEARANCE).map((hour) => (
        <View
          key={hour}
          style={[
            styles.label,
            { top: hour * 60 * metrics.perMinute - height / 2, height, width: metrics.gutter - 9 },
          ]}
        >
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_TEXT_SCALE}
            style={[type.small, { color: theme.muted }]}
          >
            {format.hour(hour)}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    position: 'absolute',
    alignItems: 'flex-end',
    justifyContent: 'center',
    overflow: 'visible',
  },
});
