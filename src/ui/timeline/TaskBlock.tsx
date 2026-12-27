import { memo, useState } from 'react';
import { type AccessibilityActionEvent, AccessibilityInfo, StyleSheet } from 'react-native';
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import Animated, { FadeOut, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { type Grip, type Nudge, nudge, type Times } from '../../domain/adjust';
import type { Lane } from '../../domain/layout';
import { progressOf } from '../../domain/steps';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { TAP_SLOP, type Theme } from '../theme';
import { formatDuration, type TimeFormat } from '../useTimeFormat';
import { BlockFace } from './BlockFace';
import { blockBox, blockGeometry } from './blockGeometry';
import type { Lifted } from './LiftedBlock';
import { ResizeHandle } from './ResizeHandle';
import { useBlockDrag } from './useBlockDrag';
import type { Metrics } from './useMetrics';

const NUDGES: Nudge[] = ['earlier', 'later', 'shorter', 'longer'];

/** Shared by every block. Has to stay the same object, or they would all redraw. */
export interface BlockControls {
  scrollY: SharedValue<number>;
  dragScroll: SharedValue<number>;
  lifted: Lifted;
  /** Height of the finger on the screen, for scrolling near the edges. */
  fingerY: SharedValue<number>;
  onSelect: (id: string) => void;
  onGrab: (id: string, times: Times, grip: Grip) => void;
  onStep: (times: Times) => void;
  onRelease: (id: string, times: Times) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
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
  drag: BlockControls;
  /** Also gets the middle of the ring, as a place on the timeline. */
  onToggleDone: (task: Task, x: number, y: number) => void;
}

export const TaskBlock = memo(function TaskBlock(props: Props) {
  const { task, lane, elapsed, selected, metrics, format, theme, drag, onToggleDone } = props;
  const { id, done } = task;
  // Where a drag would land. The block redraws only when this changes.
  const [live, setLive] = useState<Times | null>(null);
  const { start, duration } = live ?? task;

  const { left, width } = blockBox(lane, metrics);
  const { height, shape, ringSize } = blockGeometry({ start, duration }, width, metrics);

  const { body, startHandle, endHandle, place, size, hidden } = useBlockDrag({
    times: { start: task.start, duration: task.duration },
    box: { left, width },
    metrics,
    lifted: drag.lifted,
    selected,
    scrollY: drag.scrollY,
    dragScroll: drag.dragScroll,
    fingerY: drag.fingerY,
    onTap: () => drag.onSelect(id),
    onGrab: (grip) => {
      const { start, duration } = task;
      setLive({ start, duration });
      drag.onGrab(id, { start, duration }, grip);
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

  const toggle = () => {
    const centred = shape.layout === 'row' && !shape.range;
    const y = centred ? height / 2 : 10 + ringSize / 2;
    onToggleDone(task, left + width - 10 - ringSize / 2, start * metrics.perMinute + y);
  };
  const check = useTapGesture({
    hitSlop: 12,
    maxDistance: TAP_SLOP,
    onActivate: () => {
      'worklet';
      scheduleOnRN(toggle);
    },
  });

  const progress = progressOf(task.steps);
  const range = strings.timeRange(format.time(start), format.time(start + duration));
  const onAction = ({ nativeEvent }: AccessibilityActionEvent) => {
    if (nativeEvent.actionName === 'edit') return drag.onEdit(task);
    if (nativeEvent.actionName === 'delete') return drag.onDelete(task);
    const direction = NUDGES.find((name) => name === nativeEvent.actionName);
    if (!direction) return toggle();
    const next = nudge({ start, duration }, direction);
    drag.onRelease(id, next);
    AccessibilityInfo.announceForAccessibility(
      strings.timeRange(format.time(next.start), format.time(next.start + next.duration)),
    );
  };

  return (
    // Moves the detector along with the block. If only the block inside it moved, Android would
    // still look for it at the top of the day, and screen readers couldn't reach it.
    <Animated.View exiting={FadeOut.duration(160)} style={[styles.block, place]}>
      <GestureDetector gesture={body}>
        <Animated.View
          accessible
          accessibilityRole="checkbox"
          accessibilityLabel={
            strings.taskSummary(task.title, range, formatDuration(duration)) +
            (progress ? `, ${strings.details.progress(progress.done, progress.total)}` : '') +
            (task.routine ? `, ${strings.repeat.spoken}` : '')
          }
          accessibilityState={{ checked: done, selected }}
          accessibilityActions={[
            { name: 'activate', label: done ? strings.markNotDone : strings.markDone },
            { name: 'edit', label: strings.edit },
            ...NUDGES.map((name) => ({ name, label: strings.nudge[name] })),
            { name: 'delete', label: strings.delete },
          ]}
          onAccessibilityAction={onAction}
          style={size}
        >
          <Animated.View style={[StyleSheet.absoluteFill, hidden]}>
            <BlockFace
              task={task}
              times={{ start, duration }}
              width={width}
              elapsed={live ? 0 : elapsed}
              outlined={selected}
              metrics={metrics}
              format={format}
              theme={theme}
              check={check}
            />
            {selected && (
              <>
                <ResizeHandle gesture={startHandle} at="top" outside={height < 56} theme={theme} />
                <ResizeHandle gesture={endHandle} at="bottom" outside={height < 56} theme={theme} />
              </>
            )}
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  block: { position: 'absolute', left: 0, top: 0 },
});
