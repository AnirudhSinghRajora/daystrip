import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Theme } from '../theme';
import type { Metrics } from './useMetrics';

const RADIUS = 19;
const QUARTERS = Array.from({ length: 24 * 4 - 1 }, (_, index) => index + 1);
const tickWidth = (quarter: number) => (quarter % 4 === 0 ? 20 : quarter % 2 === 0 ? 11 : 6);

const Ticks = memo(function Ticks({ metrics, theme }: { metrics: Metrics; theme: Theme }) {
  return QUARTERS.map((quarter) => (
    <View
      key={quarter}
      style={[
        styles.tick,
        {
          top: quarter * 15 * metrics.perMinute - 0.75,
          width: tickWidth(quarter),
          backgroundColor: theme.tick,
        },
      ]}
    />
  ));
});

interface Props {
  now: number;
  metrics: Metrics;
  theme: Theme;
}

/** The day as one strip, marked like a ruler. The part that has passed is shaded. */
export function Ribbon({ now, metrics, theme }: Props) {
  return (
    <View
      pointerEvents="none"
      style={[
        styles.ribbon,
        { left: metrics.gutter, right: metrics.margin, backgroundColor: theme.ribbon },
      ]}
    >
      <View
        style={[
          styles.elapsed,
          { height: now * metrics.perMinute, backgroundColor: theme.elapsed },
        ]}
      />
      <Ticks metrics={metrics} theme={theme} />
    </View>
  );
}

const styles = StyleSheet.create({
  ribbon: { position: 'absolute', top: 0, bottom: 0, borderRadius: RADIUS, overflow: 'hidden' },
  elapsed: { position: 'absolute', left: 0, right: 0, top: 0 },
  tick: { position: 'absolute', left: 0, height: 1.5, borderRadius: 1 },
});
