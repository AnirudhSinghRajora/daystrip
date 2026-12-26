import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import type Animated from 'react-native-reanimated';
import {
  scrollTo,
  useAnimatedRef,
  useDerivedValue,
  useScrollOffset,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { TaskStore } from '../data';
import { minutesAhead } from '../domain/layout';
import { DEFAULT_DURATION, nextFreeStart, startAt } from '../domain/schedule';
import { type Draft, TASK_COLORS } from '../domain/task';
import type { NewTask } from '../domain/taskList';
import { ADD_BUTTON_SIZE, AddButton } from './add/AddButton';
import { AddSheet } from './add/AddSheet';
import { tick } from './haptics';
import { TodayHeader } from './TodayHeader';
import { space, useTheme } from './theme';
import { DayBar } from './timeline/DayBar';
import { Timeline } from './timeline/Timeline';
import { useMetrics } from './timeline/useMetrics';
import { useClock } from './useClock';
import { useTasks } from './useTasks';
import { useTimeFormat } from './useTimeFormat';

/** Where the current time sits on screen when the app opens, from the top. */
const NOW_POSITION = 0.33;

export function TodayScreen({ store }: { store: TaskStore }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const metrics = useMetrics();
  const format = useTimeFormat();
  const { date, minutes: now } = useClock();
  const { tasks, add, toggleDone, reschedule } = useTasks(store, date);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);

  const startDraft = useCallback(
    (start: number) => {
      tick();
      const color = TASK_COLORS[tasks.length % TASK_COLORS.length] ?? 'marigold';
      setSelectedId(null);
      setDraft({ start, duration: DEFAULT_DURATION, color });
    },
    [tasks.length],
  );
  // With a task selected, a tap beside it just lets go of it.
  const onTapEmpty = useCallback(
    (minute: number) => (selectedId ? setSelectedId(null) : startDraft(startAt(minute))),
    [selectedId, startDraft],
  );
  const closeDraft = useCallback(() => setDraft(null), []);
  const onAdd = (task: NewTask) => {
    add(task);
    closeDraft();
  };

  const busy = draft !== null || selectedId !== null;
  useEffect(() => {
    if (!busy) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      closeDraft();
      setSelectedId(null);
      return true;
    });
    return () => back.remove();
  }, [busy, closeDraft]);

  const buttonBottom = insets.bottom + space.m;
  const { perMinute } = metrics;
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useScrollOffset(scrollRef);
  const height = useSharedValue(0);
  const visibleFrom = useDerivedValue(() => scrollY.value / perMinute);
  const visibleTo = useDerivedValue(() => (scrollY.value + height.value) / perMinute);

  const opened = useRef(false);
  const onHeight = useCallback(
    (value: number) => {
      height.value = value;
      if (opened.current) return;
      opened.current = true;
      const y = Math.max(0, now * perMinute - value * NOW_POSITION);
      requestAnimationFrame(() => scrollRef.current?.scrollTo({ y, animated: false }));
    },
    [height, now, perMinute, scrollRef],
  );

  const onTravel = useCallback(
    (minute: number) => {
      'worklet';
      scrollTo(scrollRef, 0, Math.max(0, minute * perMinute - height.value / 2), false);
    },
    [height, perMinute, scrollRef],
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <TodayHeader
        date={date}
        empty={tasks.length === 0}
        ahead={minutesAhead(tasks, now)}
        theme={theme}
      />
      <View style={styles.bar}>
        <DayBar
          tasks={tasks}
          now={now}
          theme={theme}
          visibleFrom={visibleFrom}
          visibleTo={visibleTo}
          onTravel={onTravel}
        />
      </View>
      <Timeline
        tasks={tasks}
        draft={draft}
        selectedId={selectedId}
        now={now}
        metrics={metrics}
        format={format}
        theme={theme}
        bottomInset={buttonBottom + ADD_BUTTON_SIZE + space.m}
        barBottom={buttonBottom}
        scrollRef={scrollRef}
        scrollY={scrollY}
        onHeight={onHeight}
        onTapEmpty={onTapEmpty}
        onToggleDone={toggleDone}
        onSelect={setSelectedId}
        onReschedule={reschedule}
      />
      {!selectedId && (
        <AddButton
          bottom={buttonBottom}
          theme={theme}
          onPress={() => startDraft(nextFreeStart(tasks, now))}
        />
      )}
      <AddSheet
        draft={draft}
        format={format}
        theme={theme}
        bottomInset={insets.bottom}
        onChange={setDraft}
        onAdd={onAdd}
        onClose={closeDraft}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { paddingHorizontal: space.m, paddingBottom: space.s },
});
