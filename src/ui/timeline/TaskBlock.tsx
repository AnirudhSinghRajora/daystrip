import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { Lane } from '../../domain/layout';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { blockColors, blockInk, TAP_SLOP, type Theme } from '../theme';
import { formatDuration, type TimeFormat } from '../useTimeFormat';
import { BlockContent } from './BlockContent';
import { blockShape } from './blockShape';
import { DoneCheck } from './DoneCheck';
import type { Metrics } from './useMetrics';

const LANE_GAP = 4;
const MIN_HEIGHT = 22;

interface Props {
  task: Task;
  lane: Lane;
  /** Minutes of the task already gone, while it is happening. */
  elapsed: number;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
  /** Also gets the middle of the ring, as a place on the timeline. */
  onToggleDone: (task: Task, x: number, y: number) => void;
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

export const TaskBlock = memo(function TaskBlock(props: Props) {
  const { task, lane, elapsed, metrics, format, theme, onToggleDone } = props;
  const { start, duration, done } = task;
  const { scale, perMinute } = metrics;
  const color = blockColors[task.color];
  const ink = done ? theme.doneInk : blockInk;

  const column = metrics.track / lane.lanes;
  const reachesEdge = lane.lane + lane.span === lane.lanes;
  const top = start * perMinute;
  const left = metrics.gutter + metrics.inset + lane.lane * column;
  const width = column * lane.span - (reachesEdge ? 0 : LANE_GAP);
  const height = Math.max(duration * perMinute, MIN_HEIGHT) - 2;
  const shape = blockShape(width / scale, height / scale);
  const ringSize = (shape.smallRing ? 16 : 24) * scale;

  const doneness = useDoneness(done);
  // The colour drains towards the check mark, leaving a pale block behind.
  const drain = useAnimatedStyle(() => ({ transform: [{ scaleX: 1 - doneness.value }] }));

  const toggle = () => {
    const centred = shape.layout === 'row' && shape.detail !== 'range';
    const y = centred ? height / 2 : 10 + ringSize / 2;
    onToggleDone(task, left + width - 10 - ringSize / 2, top + y);
  };
  const check = useTapGesture({
    hitSlop: 12,
    maxDistance: TAP_SLOP,
    onActivate: () => {
      'worklet';
      scheduleOnRN(toggle);
    },
  });

  // Keeps a tap on a task from reaching the timeline, where it would add a new one.
  const body = useTapGesture({ maxDistance: TAP_SLOP });

  const range = strings.timeRange(format.time(start), format.time(start + duration));
  return (
    <GestureDetector gesture={body}>
      <View
        accessible
        accessibilityRole="checkbox"
        accessibilityLabel={strings.taskSummary(task.title, range, formatDuration(duration))}
        accessibilityState={{ checked: done }}
        accessibilityActions={[
          { name: 'activate', label: done ? strings.markNotDone : strings.markDone },
        ]}
        onAccessibilityAction={toggle}
        style={[
          styles.block,
          {
            top,
            left,
            width,
            height,
            borderRadius: Math.min(14, height / 2.4),
            backgroundColor: theme.ribbon,
          },
        ]}
      >
        <View style={[StyleSheet.absoluteFill, { backgroundColor: color, opacity: 0.3 }]} />
        <Animated.View
          style={[StyleSheet.absoluteFill, styles.solid, { backgroundColor: color }, drain]}
        />
        {elapsed > 0 && !done && <View style={[styles.elapsed, { height: elapsed * perMinute }]} />}
        <BlockContent
          task={task}
          shape={shape}
          format={format}
          scale={scale}
          ink={ink}
          ring={
            <GestureDetector gesture={check}>
              <View>
                <DoneCheck
                  progress={doneness}
                  size={ringSize}
                  ink={ink}
                  tint={theme.dark ? blockInk : color}
                />
              </View>
            </GestureDetector>
          }
        />
      </View>
    </GestureDetector>
  );
});

const styles = StyleSheet.create({
  block: { position: 'absolute', overflow: 'hidden' },
  solid: { transformOrigin: 'right' },
  elapsed: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    backgroundColor: 'rgba(16, 32, 26, 0.16)',
  },
});
