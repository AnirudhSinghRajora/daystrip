import { StyleSheet } from 'react-native';
import Animated, { FadeOut, ZoomIn } from 'react-native-reanimated';
import type { Draft } from '../../domain/task';
import { blockColors, type Theme } from '../theme';
import type { Metrics } from './useMetrics';

/** Where the task being added will land. */
export function DraftBlock({
  draft,
  metrics,
  theme,
}: {
  draft: Draft;
  metrics: Metrics;
  theme: Theme;
}) {
  return (
    <Animated.View
      pointerEvents="none"
      entering={ZoomIn.springify().damping(16).stiffness(260)}
      exiting={FadeOut.duration(120)}
      style={[
        styles.block,
        {
          top: draft.start * metrics.perMinute,
          height: draft.duration * metrics.perMinute - 2,
          left: metrics.gutter + metrics.inset,
          width: metrics.track,
          borderColor: theme.ink,
          backgroundColor: `${blockColors[draft.color]}99`,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  block: { position: 'absolute', borderRadius: 10, borderWidth: 2, borderStyle: 'dashed' },
});
