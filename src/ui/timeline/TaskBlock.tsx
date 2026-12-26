import { memo, useEffect, useState } from 'react';
import { type AccessibilityActionEvent, AccessibilityInfo, StyleSheet, View } from 'react-native';
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { type Nudge, nudge, type Times } from '../../domain/adjust';
import type { Lane } from '../../domain/layout';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { blockColors, blockInk, TAP_SLOP, type Theme } from '../theme';
import { formatDuration, type TimeFormat } from '../useTimeFormat';
import { BlockContent } from './BlockContent';
import { blockShape } from './blockShape';
import { DoneCheck } from './DoneCheck';
import { ResizeHandle } from './ResizeHandle';
import { useBlockDrag } from './useBlockDrag';
import type { Metrics } from './useMetrics';

const LANE_GAP = 4;
const MIN_HEIGHT = 22;
const NUDGES: Nudge[] = ['earlier', 'later', 'shorter', 'longer'];

/** Shared by every block. Has to stay the same object, or they would all redraw. */
export interface DragControls {
  scrollY: SharedValue<number>;
  /** Height of the finger on the screen, for scrolling near the edges. */
  fingerY: SharedValue<number>;
  onSelect: (id: string) => void;
  onGrab: (id: string, times: Times) => void;
  onStep: (times: Times) => void;
  onRelease: (id: string, times: Times) => void;
}

interface Props {
  task: Task;
  lane: Lane;
  /** Minutes of the task already gone, while it is happening. */
  elapsed: number;
  selected: boolean;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
  drag: DragControls;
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
  const { task, lane, elapsed, selected, metrics, format, theme, drag, onToggleDone } = props;
  const { id, done } = task;
  const { scale, perMinute } = metrics;
  const color = blockColors[task.color];
  const ink = done ? theme.doneInk : blockInk;

  // Where a drag would land. The block redraws only when this changes.
  const [live, setLive] = useState<Times | null>(null);
  const { start, duration } = live ?? task;

  const column = metrics.track / lane.lanes;
  const reachesEdge = lane.lane + lane.span === lane.lanes;
  const left = metrics.gutter + metrics.inset + lane.lane * column;
  const width = column * lane.span - (reachesEdge ? 0 : LANE_GAP);
  const height = Math.max(duration * perMinute, MIN_HEIGHT) - 2;
  const shape = blockShape(width / scale, height / scale);
  const radius = Math.min(14, height / 2.4);
  const ringSize = (shape.smallRing ? 16 : 24) * scale;

  const { body, startHandle, endHandle, place, size } = useBlockDrag({
    times: { start: task.start, duration: task.duration },
    box: { left, width },
    perMinute,
    minHeight: MIN_HEIGHT,
    selected,
    scrollY: drag.scrollY,
    fingerY: drag.fingerY,
    onTap: () => drag.onSelect(id),
    onGrab: () => {
      const { start, duration } = task;
      setLive({ start, duration });
      drag.onGrab(id, { start, duration });
    },
    onStep: (times) => {
      setLive(times);
      drag.onStep(times);
    },
    onRelease: (times) => {
      setLive(null);
      drag.onRelease(id, times);
    },
  });

  const doneness = useDoneness(done);
  // The colour drains towards the check mark, leaving a pale block behind.
  const drain = useAnimatedStyle(() => ({ transform: [{ scaleX: 1 - doneness.value }] }));

  const toggle = () => {
    const centred = shape.layout === 'row' && !shape.range;
    const y = centred ? height / 2 : 10 + ringSize / 2;
    onToggleDone(task, left + width - 10 - ringSize / 2, start * perMinute + y);
  };
  const check = useTapGesture({
    hitSlop: 12,
    maxDistance: TAP_SLOP,
    onActivate: () => {
      'worklet';
      scheduleOnRN(toggle);
    },
  });

  const range = strings.timeRange(format.time(start), format.time(start + duration));
  const onAction = ({ nativeEvent }: AccessibilityActionEvent) => {
    const direction = NUDGES.find((name) => name === nativeEvent.actionName);
    if (!direction) return toggle();
    const next = nudge({ start, duration }, direction);
    drag.onRelease(id, next);
    AccessibilityInfo.announceForAccessibility(
      strings.timeRange(format.time(next.start), format.time(next.start + next.duration)),
    );
  };

  return (
    <GestureDetector gesture={body}>
      <Animated.View
        accessible
        accessibilityRole="checkbox"
        accessibilityLabel={strings.taskSummary(task.title, range, formatDuration(duration))}
        accessibilityState={{ checked: done, selected }}
        accessibilityActions={[
          { name: 'activate', label: done ? strings.markNotDone : strings.markDone },
          ...NUDGES.map((name) => ({ name, label: strings.nudge[name] })),
        ]}
        onAccessibilityAction={onAction}
        style={[styles.block, place, size]}
      >
        <View style={[styles.face, { borderRadius: radius, backgroundColor: theme.ribbon }]}>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: color, opacity: 0.3 }]} />
          <Animated.View
            style={[StyleSheet.absoluteFill, styles.solid, { backgroundColor: color }, drain]}
          />
          {elapsed > 0 && !done && (
            <View style={[styles.elapsed, { height: elapsed * perMinute }]} />
          )}
          <BlockContent
            task={task}
            times={{ start, duration }}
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
        {selected && (
          <>
            <View
              pointerEvents="none"
              style={[styles.outline, { borderRadius: radius, borderColor: theme.ink }]}
            />
            <ResizeHandle gesture={startHandle} at="top" outside={height < 56} theme={theme} />
            <ResizeHandle gesture={endHandle} at="bottom" outside={height < 56} theme={theme} />
          </>
        )}
      </Animated.View>
    </GestureDetector>
  );
});

const styles = StyleSheet.create({
  block: { position: 'absolute', left: 0, top: 0 },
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
