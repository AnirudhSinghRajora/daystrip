import { type ComponentProps, useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  useExclusiveGestures,
  type usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  type AnimatedRef,
  LayoutAnimationConfig,
  type SharedValue,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { type Grip, type Nudge, nudge, type Times } from '../../domain/adjust';
import type { CalendarEvent } from '../../domain/calendar';
import type { LocalDate } from '../../domain/day';
import { minutesInto } from '../../domain/schedule';
import type { Draft, Task } from '../../domain/task';
import { lift, settle, step, tick } from '../haptics';
import { useSetting } from '../settings/useSettings';
import { TAP_SLOP, type Theme } from '../theme';
import type { TimeFormat } from '../useTimeFormat';
import { AdjustBar } from './AdjustBar';
import { Confetti } from './Confetti';
import { DraftBlock } from './DraftBlock';
import { EventBlock } from './EventBlock';
import { CLEARANCE, HourLabels } from './HourLabels';
import { type Lifted, LiftedBlock } from './LiftedBlock';
import { NowLine } from './NowLine';
import { Ribbon } from './Ribbon';
import { SelectedTimes } from './SelectedTimes';
import { type BlockControls, TaskBlock } from './TaskBlock';
import { useBursts } from './useBursts';
import { useDraftScroll } from './useDraftScroll';
import { useEdgeScroll } from './useEdgeScroll';
import { useLanes } from './useLanes';
import type { Metrics } from './useMetrics';

const FULL_WIDTH = { lane: 0, lanes: 1, span: 1 };

interface Props {
  tasks: readonly Task[];
  /** From the phone's calendar. They share the space with tasks, but stay put. */
  events: readonly CalendarEvent[];
  /** A task being added. It isn't in `tasks` yet. */
  draft: Draft | null;
  /** A task being dragged in from the inbox, with the times it would land on. */
  landing: Task | null;
  /** Start of the task open in the sheet, which has to stay in view above it. */
  openStart: number | undefined;
  selectedId: string | null;
  date: LocalDate;
  /** Minutes of the day that have gone by. */
  passed: number;
  isToday: boolean;
  /** Changes the day. */
  swipe: ReturnType<typeof usePanGesture>;
  slideStyle: ComponentProps<typeof Animated.View>['style'];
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
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onOpenEvent: (event: CalendarEvent) => void;
}

export function Timeline(props: Props) {
  const { tasks, draft, landing, openStart, metrics, format, theme, bottomInset, scrollRef } =
    props;
  const { selectedId, barBottom, scrollY, onSelect, onReschedule, onEdit, onDelete } = props;
  const { events, onHeight, onTapEmpty, onToggleDone, onOpenEvent } = props;
  const { date, passed, isToday, swipe, slideStyle } = props;
  const { perMinute } = metrics;
  const exactTimes = useSetting('exactTimes');
  const [dragged, setDragged] = useState<(Times & { id: string; grip: Grip }) | null>(null);
  // During a drag, everything makes room as if the task had already landed.
  const arranged = useMemo(() => {
    if (landing) return [...tasks, landing];
    return tasks.map((task) =>
      task.id === dragged?.id
        ? { ...task, start: dragged.start, duration: dragged.duration }
        : task,
    );
  }, [tasks, dragged, landing]);
  const lanes = useLanes(useMemo(() => [...arranged, ...events], [arranged, events]));
  // Screen readers go through tasks in this order.
  const ordered = useMemo(
    () => [...tasks, ...events].sort((a, b) => a.start - b.start),
    [tasks, events],
  );

  const { paddingBottom, onViewport } = useDraftScroll({
    start: openStart,
    metrics,
    bottomInset,
    scrollRef,
  });

  const { fingerY, dragScroll, setEdgeScroll } = useEdgeScroll(
    scrollRef,
    metrics.dayHeight + bottomInset,
  );
  const liftedY = useSharedValue(0);
  const liftedHeight = useSharedValue(0);
  const liftedShown = useSharedValue(0);
  const lifted = useMemo<Lifted>(
    () => ({ y: liftedY, height: liftedHeight, shown: liftedShown }),
    [liftedY, liftedHeight, liftedShown],
  );
  const drag = useMemo<BlockControls>(
    () => ({
      scrollY,
      dragScroll,
      lifted,
      fingerY,
      onSelect: (id) => {
        tick();
        onSelect(id);
      },
      onGrab: (id, times, grip) => {
        lift();
        onSelect(id);
        setDragged({ id, grip, ...times });
        setEdgeScroll(true);
      },
      onStep: (times) => {
        step();
        setDragged((current) => current && { ...current, ...times });
      },
      onRelease: (id, times) => {
        settle();
        setEdgeScroll(false);
        setDragged(null);
        onReschedule(id, times);
      },
      onEdit,
      onDelete,
    }),
    [scrollY, dragScroll, lifted, fingerY, onSelect, onReschedule, onEdit, onDelete, setEdgeScroll],
  );

  const selected = arranged.find((task) => task.id === selectedId);
  // Something being dragged always says where it would land.
  const held = landing ?? (exactTimes || dragged ? selected : undefined);
  const ends = held ? [held.start, held.start + held.duration] : [];
  const taken = isToday ? [passed, ...ends] : ends;
  const nowCovered = ends.some((time) => Math.abs(time - passed) < CLEARANCE);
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
  const background = useExclusiveGestures(swipe, tap);

  return (
    <View style={styles.fill}>
      <Animated.ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        onLayout={(event) => {
          onViewport(event.nativeEvent.layout.height);
          onHeight(event.nativeEvent.layout.height);
        }}
        contentContainerStyle={{ paddingBottom }}
      >
        <GestureDetector gesture={background}>
          <View style={{ height: metrics.dayHeight }}>
            <HourLabels taken={taken} metrics={metrics} format={format} theme={theme} />
            <Ribbon passed={passed} metrics={metrics} theme={theme} />
            {isToday && (
              <NowLine
                now={passed}
                bare={nowCovered}
                metrics={metrics}
                format={format}
                theme={theme}
              />
            )}
            {selected && exactTimes && (
              <SelectedTimes
                key={selected.id}
                task={selected}
                lifted={lifted}
                metrics={metrics}
                format={format}
                theme={theme}
              />
            )}
            <LayoutAnimationConfig key={date} skipExiting>
              <Animated.View pointerEvents="box-none" style={[StyleSheet.absoluteFill, slideStyle]}>
                {ordered.map((item) =>
                  'entry' in item ? (
                    <EventBlock
                      key={item.id}
                      event={item}
                      lane={lanes.get(item.id) ?? FULL_WIDTH}
                      past={item.start + item.duration <= passed}
                      metrics={metrics}
                      format={format}
                      theme={theme}
                      onOpen={onOpenEvent}
                    />
                  ) : (
                    <TaskBlock
                      key={item.id}
                      task={item}
                      lane={lanes.get(item.id) ?? FULL_WIDTH}
                      elapsed={minutesInto(item, passed)}
                      selected={item.id === selectedId}
                      metrics={metrics}
                      format={format}
                      theme={theme}
                      drag={drag}
                      onToggleDone={onToggle}
                    />
                  ),
                )}
              </Animated.View>
            </LayoutAnimationConfig>
            {draft && <DraftBlock draft={draft} metrics={metrics} theme={theme} />}
            {bursts.map(({ id, x, y }) => (
              <Confetti key={id} id={id} x={x} y={y} theme={theme} onEnd={endBurst} />
            ))}
          </View>
        </GestureDetector>
      </Animated.ScrollView>
      {dragged && selected && (
        <LiftedBlock
          task={selected}
          lane={lanes.get(selected.id) ?? FULL_WIDTH}
          grip={dragged.grip}
          lifted={lifted}
          metrics={metrics}
          format={format}
          theme={theme}
        />
      )}
      {selected && !dragged && openStart === undefined && (
        <AdjustBar
          color={selected.color}
          bottom={barBottom}
          theme={theme}
          onNudge={onNudge}
          onEdit={() => onEdit(selected)}
          onDelete={() => onDelete(selected)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
