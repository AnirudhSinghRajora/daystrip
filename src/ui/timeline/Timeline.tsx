import { useCallback, useMemo } from 'react';
import { View } from 'react-native';
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import Animated, { type AnimatedRef } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { assignLanes } from '../../domain/layout';
import { minutesInto } from '../../domain/schedule';
import type { Task } from '../../domain/task';
import type { Draft } from '../add/AddSheet';
import { TAP_SLOP, type Theme } from '../theme';
import type { TimeFormat } from '../useTimeFormat';
import { Confetti } from './Confetti';
import { DraftBlock } from './DraftBlock';
import { HourLabels } from './HourLabels';
import { NowLine } from './NowLine';
import { Ribbon } from './Ribbon';
import { TaskBlock } from './TaskBlock';
import { useBursts } from './useBursts';
import { useDraftScroll } from './useDraftScroll';
import type { Metrics } from './useMetrics';

const FULL_WIDTH = { lane: 0, lanes: 1, span: 1 };

interface Props {
  tasks: readonly Task[];
  draft: Draft | null;
  now: number;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
  bottomInset: number;
  scrollRef: AnimatedRef<Animated.ScrollView>;
  onHeight: (height: number) => void;
  /** An empty spot was tapped, at this minute of the day. */
  onTapEmpty: (minute: number) => void;
  onToggleDone: (id: string, wasDone: boolean) => void;
}

export function Timeline(props: Props) {
  const { tasks, draft, now, metrics, format, theme, bottomInset, scrollRef } = props;
  const { onHeight, onTapEmpty, onToggleDone } = props;
  const { perMinute } = metrics;
  const lanes = useMemo(() => assignLanes(tasks), [tasks]);
  // Screen readers go through tasks in this order.
  const ordered = useMemo(() => [...tasks].sort((a, b) => a.start - b.start), [tasks]);

  const { paddingBottom, onViewport } = useDraftScroll({
    start: draft?.start,
    metrics,
    bottomInset,
    scrollRef,
  });

  const { bursts, burst, endBurst } = useBursts();
  const onToggle = useCallback(
    (task: Task, x: number, y: number) => {
      if (!task.done) burst(x, y);
      onToggleDone(task.id, task.done);
    },
    [burst, onToggleDone],
  );

  const tap = useTapGesture({
    maxDistance: TAP_SLOP,
    onActivate: (event) => {
      'worklet';
      scheduleOnRN(onTapEmpty, event.y / perMinute);
    },
  });

  return (
    <Animated.ScrollView
      ref={scrollRef}
      showsVerticalScrollIndicator={false}
      onLayout={(event) => {
        onViewport(event.nativeEvent.layout.height);
        onHeight(event.nativeEvent.layout.height);
      }}
      contentContainerStyle={{ paddingBottom }}
    >
      <GestureDetector gesture={tap}>
        <View style={{ height: metrics.dayHeight }}>
          <HourLabels now={now} metrics={metrics} format={format} theme={theme} />
          <Ribbon now={now} metrics={metrics} theme={theme} />
          <NowLine now={now} metrics={metrics} format={format} theme={theme} />
          {ordered.map((task) => (
            <TaskBlock
              key={task.id}
              task={task}
              lane={lanes.get(task.id) ?? FULL_WIDTH}
              elapsed={minutesInto(task, now)}
              metrics={metrics}
              format={format}
              theme={theme}
              onToggleDone={onToggle}
            />
          ))}
          {draft && <DraftBlock draft={draft} metrics={metrics} theme={theme} />}
          {bursts.map(({ id, x, y }) => (
            <Confetti key={id} id={id} x={x} y={y} onEnd={endBurst} />
          ))}
        </View>
      </GestureDetector>
    </Animated.ScrollView>
  );
}
