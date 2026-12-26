import { memo, useLayoutEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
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
  /** Minutes of the day that have gone by. */
  passed: number;
  metrics: Metrics;
  theme: Theme;
}

/** The day as one strip, marked like a ruler. The part that has passed is shaded. */
export function Ribbon({ passed, metrics, theme }: Props) {
  const shaded = useSharedValue(passed);
  useLayoutEffect(() => {
    shaded.value = withTiming(passed, { duration: 260 });
  }, [passed, shaded]);
  const { dayHeight, perMinute } = metrics;
  const shade = useAnimatedStyle(() => ({
    transform: [{ translateY: shaded.value * perMinute - dayHeight }],
  }));
  return (
    <View
      pointerEvents="none"
      style={[
        styles.ribbon,
        { left: metrics.gutter, right: metrics.margin, backgroundColor: theme.ribbon },
      ]}
    >
      <Animated.View style={[styles.elapsed, { backgroundColor: theme.elapsed }, shade]} />
      <Ticks metrics={metrics} theme={theme} />
    </View>
  );
}

const styles = StyleSheet.create({
  ribbon: { position: 'absolute', top: 0, bottom: 0, borderRadius: RADIUS, overflow: 'hidden' },
  elapsed: { position: 'absolute', inset: 0 },
  tick: { position: 'absolute', left: 0, height: 1.5, borderRadius: 1 },
});
