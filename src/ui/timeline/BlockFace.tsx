import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, type useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { Times } from '../../domain/adjust';
import type { Task } from '../../domain/task';
import { blockColors, blockInk, type Theme } from '../theme';
import type { TimeFormat } from '../useTimeFormat';
import { BlockContent } from './BlockContent';
import { blockGeometry } from './blockGeometry';
import { DoneCheck } from './DoneCheck';
import type { Metrics } from './useMetrics';

interface Props {
  task: Task;
  times: Times;
  width: number;
  /** Minutes of the task already gone, while it is happening. */
  elapsed: number;
  outlined: boolean;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
  /** Completes the task when its ring is tapped. */
  check?: ReturnType<typeof useTapGesture>;
}

/** 0 to 1 as a task is completed. Coming back is quicker. */
function useDoneness(done: boolean) {
  const progress = useSharedValue(done ? 1 : 0);
  useEffect(() => {
    const duration = done ? 520 : 220;
    progress.value = withTiming(done ? 1 : 0, { duration, easing: Easing.out(Easing.cubic) });
  }, [done, progress]);
  return progress;
}

/** How a task looks. Fills whatever it is placed in. */
export function BlockFace(props: Props) {
  const { task, times, width, elapsed, outlined, metrics, format, theme, check } = props;
  const { done } = task;
  const { shape, radius, ringSize } = blockGeometry(times, width, metrics);
  const color = blockColors[task.color];
  const ink = done ? theme.doneInk : blockInk;

  const doneness = useDoneness(done);
  // The colour drains towards the check mark, leaving a pale block behind.
  const drain = useAnimatedStyle(() => ({ transform: [{ scaleX: 1 - doneness.value }] }));

  const ring = (
    <View>
      <DoneCheck
        progress={doneness}
        size={ringSize}
        ink={ink}
        tint={theme.dark ? blockInk : color}
      />
    </View>
  );

  return (
    <>
      <View style={[styles.face, { borderRadius: radius, backgroundColor: theme.ribbon }]}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: color, opacity: 0.3 }]} />
        <Animated.View
          style={[StyleSheet.absoluteFill, styles.solid, { backgroundColor: color }, drain]}
        />
        {elapsed > 0 && !done && (
          <View style={[styles.elapsed, { height: elapsed * metrics.perMinute }]} />
        )}
        <BlockContent
          task={task}
          times={times}
          shape={shape}
          format={format}
          scale={metrics.scale}
          ink={ink}
          ring={check ? <GestureDetector gesture={check}>{ring}</GestureDetector> : ring}
        />
      </View>
      {outlined && (
        <View
          pointerEvents="none"
          style={[styles.outline, { borderRadius: radius, borderColor: theme.ink }]}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  face: { position: 'absolute', inset: 0, overflow: 'hidden' },
  // On top of the face, not around it, so selecting a task doesn't shift its text.
  outline: { position: 'absolute', inset: 0, borderWidth: 2 },
  solid: { transformOrigin: 'right' },
  elapsed: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    backgroundColor: 'rgba(16, 32, 26, 0.16)',
  },
});
