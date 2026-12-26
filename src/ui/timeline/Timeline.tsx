import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import Animated, { type AnimatedRef, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { type Nudge, nudge, type Times } from '../../domain/adjust';
import { assignLanes } from '../../domain/layout';
import { minutesInto } from '../../domain/schedule';
import type { Task } from '../../domain/task';
import type { Draft } from '../add/AddSheet';
import { lift, settle, tick } from '../haptics';
import { TAP_SLOP, type Theme } from '../theme';
import type { TimeFormat } from '../useTimeFormat';
import { AdjustBar } from './AdjustBar';
import { Confetti } from './Confetti';
import { DraftBlock } from './DraftBlock';
import { DragTimes } from './DragTimes';
import { HourLabels } from './HourLabels';
import { NowLine } from './NowLine';
import { Ribbon } from './Ribbon';
import { type DragControls, TaskBlock } from './TaskBlock';
import { useBursts } from './useBursts';
import { useDraftScroll } from './useDraftScroll';
import { useEdgeScroll } from './useEdgeScroll';
import type { Metrics } from './useMetrics';

const FULL_WIDTH = { lane: 0, lanes: 1, span: 1 };

interface Props {
  tasks: readonly Task[];
  draft: Draft | null;
  selectedId: string | null;
  now: number;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
  bottomInset: number;
  /** Bottom edge of the buttons over the timeline. */
  barBottom: number;
  scrollRef: AnimatedRef<Animated.ScrollView>;
  scrollY: SharedValue<number>;
  onHeight: (height: number) => void;
  /** An empty spot was tapped, at this minute of the day. */
  onTapEmpty: (minute: number) => void;
  onToggleDone: (id: string, wasDone: boolean) => void;
  onSelect: (id: string | null) => void;
  onReschedule: (id: string, times: Times) => void;
}

export function Timeline(props: Props) {
  const { tasks, draft, now, metrics, format, theme, bottomInset, scrollRef } = props;
  const { selectedId, barBottom, scrollY, onSelect, onReschedule } = props;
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

  const [dragged, setDragged] = useState<Times | null>(null);
  const { fingerY, setEdgeScroll } = useEdgeScroll(
    scrollRef,
    scrollY,
    metrics.dayHeight + bottomInset,
  );
  const drag = useMemo<DragControls>(
    () => ({
      scrollY,
      fingerY,
      onSelect: (id) => {
        tick();
        onSelect(id);
      },
      onGrab: (id, times) => {
        lift();
        onSelect(id);
        setDragged(times);
        setEdgeScroll(true);
      },
      onStep: (times) => {
        tick();
        setDragged(times);
      },
      onRelease: (id, times) => {
        settle();
        setEdgeScroll(false);
        setDragged(null);
        onReschedule(id, times);
      },
    }),
    [scrollY, fingerY, onSelect, onReschedule, setEdgeScroll],
  );

  const taken = dragged ? [now, dragged.start, dragged.start + dragged.duration] : [now];
  const selected = tasks.find((task) => task.id === selectedId);
  const onNudge = (direction: Nudge) => {
    if (!selected) return;
    tick();
    onReschedule(selected.id, nudge(selected, direction));
  };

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
    <>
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
            <HourLabels taken={taken} metrics={metrics} format={format} theme={theme} />
            <Ribbon now={now} metrics={metrics} theme={theme} />
            <NowLine now={now} metrics={metrics} format={format} theme={theme} />
            {ordered.map((task) => (
              <TaskBlock
                key={task.id}
                task={task}
                lane={lanes.get(task.id) ?? FULL_WIDTH}
                elapsed={minutesInto(task, now)}
                selected={task.id === selectedId}
                metrics={metrics}
                format={format}
                theme={theme}
                drag={drag}
                onToggleDone={onToggle}
              />
            ))}
            {draft && <DraftBlock draft={draft} metrics={metrics} theme={theme} />}
            {dragged && (
              <DragTimes times={dragged} metrics={metrics} format={format} theme={theme} />
            )}
            {bursts.map(({ id, x, y }) => (
              <Confetti key={id} id={id} x={x} y={y} onEnd={endBurst} />
            ))}
          </View>
        </GestureDetector>
      </Animated.ScrollView>
      {selected && !dragged && <AdjustBar bottom={barBottom} theme={theme} onNudge={onNudge} />}
    </>
  );
}
