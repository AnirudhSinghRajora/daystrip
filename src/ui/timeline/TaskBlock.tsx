import { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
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
import { taskIcons } from '../taskIcons';
import { blockColors, blockInk, TAP_SLOP, type Theme, type } from '../theme';
import { formatDuration, type TimeFormat } from '../useTimeFormat';
import { DoneCheck } from './DoneCheck';
import { MAX_TEXT_SCALE, type Metrics } from './useMetrics';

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
  onToggleDone: (id: string, wasDone: boolean) => void;
}

/** How much fits: `tiny` has a small title, `roomy` adds the time on a second line. */
function sizeOf(duration: number): 'tiny' | 'snug' | 'roomy' {
  if (duration < 25) return 'tiny';
  return duration < 40 ? 'snug' : 'roomy';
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
  const { id, title, start, duration, done } = task;
  const Icon = taskIcons[task.icon];
  const size = sizeOf(duration);
  const shared = lane.lanes > 1;
  // With large text, the title needs the room more. The height still shows the length.
  const showsLength = size !== 'roomy' && !shared && metrics.scale < 1.3;
  const color = blockColors[task.color];
  const ink = done ? theme.doneInk : blockInk;

  const range = strings.timeRange(format.time(start), format.time(start + duration));
  const height = Math.max(duration * metrics.perMinute, MIN_HEIGHT) - 2;
  const laneWidth = metrics.track / lane.lanes;

  const doneness = useDoneness(done);
  // The colour drains towards the check mark, leaving a pale block behind.
  const drain = useAnimatedStyle(() => ({ transform: [{ scaleX: 1 - doneness.value }] }));

  const toggle = () => onToggleDone(id, done);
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

  return (
    <GestureDetector gesture={body}>
      <View
        accessible
        accessibilityRole="checkbox"
        accessibilityLabel={strings.taskSummary(title, range, formatDuration(duration))}
        accessibilityState={{ checked: done }}
        accessibilityActions={[
          { name: 'activate', label: done ? strings.markNotDone : strings.markDone },
        ]}
        onAccessibilityAction={toggle}
        style={[
          styles.block,
          {
            top: start * metrics.perMinute,
            left: metrics.gutter + metrics.inset + lane.lane * laneWidth,
            width: laneWidth - (shared ? LANE_GAP : 0),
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
        {elapsed > 0 && !done && (
          <View style={[styles.elapsed, { height: elapsed * metrics.perMinute }]} />
        )}
        <View style={[styles.row, size === 'roomy' ? styles.top : styles.middle]}>
          <Icon size={(size === 'tiny' ? 14 : 20) * metrics.scale} color={ink} strokeWidth={2.2} />
          <View style={styles.text}>
            <Text
              numberOfLines={shared && duration >= 75 ? 2 : 1}
              maxFontSizeMultiplier={MAX_TEXT_SCALE}
              style={[
                size === 'tiny' ? type.blockSmall : type.block,
                { color: ink },
                done && styles.struck,
              ]}
            >
              {title}
            </Text>
            {size === 'roomy' && (
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={MAX_TEXT_SCALE}
                style={[type.small, styles.detail, { color: ink }]}
              >
                {shared ? format.time(start) : range}
              </Text>
            )}
          </View>
          {showsLength && (
            <Text
              maxFontSizeMultiplier={MAX_TEXT_SCALE}
              style={[type.small, styles.detail, { color: ink }]}
            >
              {formatDuration(duration)}
            </Text>
          )}
          <GestureDetector gesture={check}>
            <View>
              <DoneCheck
                progress={doneness}
                size={(size === 'tiny' ? 16 : 24) * metrics.scale}
                ink={ink}
                tint={theme.dark ? blockInk : color}
              />
            </View>
          </GestureDetector>
        </View>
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
  row: { flex: 1, flexDirection: 'row', paddingHorizontal: 11, gap: 9 },
  top: { alignItems: 'flex-start', paddingTop: 10 },
  middle: { alignItems: 'center' },
  text: { flex: 1 },
  struck: { textDecorationLine: 'line-through' },
  detail: { opacity: 0.8 },
});
