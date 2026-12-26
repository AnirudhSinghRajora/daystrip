import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import type { LocalDate } from '../domain/day';
import { DEFAULT_DURATION, nextFreeStart, startAt } from '../domain/schedule';
import { type Draft, TASK_COLORS, type Task } from '../domain/task';
import type { NewTask } from '../domain/taskList';
import { DAY_MINUTES } from '../domain/time';
import { DayHeader } from './DayHeader';
import { DayStrip } from './DayStrip';
import { settle, tick } from './haptics';
import { ADD_BUTTON_SIZE, AddButton } from './sheet/AddButton';
import { TaskSheet } from './sheet/TaskSheet';
import { space, useTheme } from './theme';
import { DayBar } from './timeline/DayBar';
import { Timeline } from './timeline/Timeline';
import { UndoBar } from './timeline/UndoBar';
import { useDaySlide } from './timeline/useDaySlide';
import { useMetrics } from './timeline/useMetrics';
import { useClock } from './useClock';
import { useTasks } from './useTasks';
import { useTimeFormat } from './useTimeFormat';
import { useViewedDay } from './useViewedDay';

/** Where the current time sits on screen when the app opens, from the top. */
const NOW_POSITION = 0.33;
/** Where the add button starts looking for free time on any day but today. */
const MORNING = 9 * 60;

export function DayScreen({ store }: { store: TaskStore }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const metrics = useMetrics();
  const format = useTimeFormat();
  const { date: today, minutes: now } = useClock();
  const { date, show } = useViewedDay(today);
  const isToday = date === today;
  const passed = isToday ? now : date < today ? DAY_MINUTES : 0;
  const { tasks: saved, add, toggleDone, edit, remove, ...undo } = useTasks(store, date);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editing, setEditing] = useState<Task | null>(null);
  // While a task is open in the sheet, the day already shows it with the changes.
  const tasks = useMemo(
    () =>
      editing && draft
        ? saved.map((task) => (task.id === editing.id ? { ...task, ...draft } : task))
        : saved,
    [saved, editing, draft],
  );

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
  const onEdit = useCallback((task: Task) => {
    tick();
    const { start, duration, color } = task;
    setSelectedId(task.id);
    setEditing(task);
    setDraft({ start, duration, color });
  }, []);
  const onDelete = useCallback(
    (task: Task) => {
      setSelectedId(null);
      remove(task);
    },
    [remove],
  );
  const closeSheet = useCallback(() => {
    setDraft(null);
    setEditing(null);
  }, []);
  const onSubmit = (task: NewTask) => {
    if (editing) {
      settle();
      edit(editing.id, task);
      setSelectedId(null);
    } else {
      add(task);
    }
    closeSheet();
  };

  const { swipe, slideStyle, goTo } = useDaySlide(
    date,
    useCallback(
      (next: LocalDate) => {
        tick();
        setSelectedId(null);
        show(next);
      },
      [show],
    ),
  );

  const busy = draft !== null || selectedId !== null;
  useEffect(() => {
    if (!busy) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (draft) closeSheet();
      else setSelectedId(null);
      return true;
    });
    return () => back.remove();
  }, [busy, draft, closeSheet]);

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
      <DayHeader
        date={date}
        tasks={tasks}
        passed={passed}
        isToday={isToday}
        theme={theme}
        onToday={() => goTo(today)}
      />
      <DayStrip date={date} today={today} theme={theme} onPick={goTo} />
      <View style={styles.bar}>
        <DayBar
          tasks={tasks}
          passed={passed}
          isToday={isToday}
          theme={theme}
          visibleFrom={visibleFrom}
          visibleTo={visibleTo}
          onTravel={onTravel}
        />
      </View>
      <Timeline
        tasks={tasks}
        draft={editing ? null : draft}
        openStart={draft?.start}
        selectedId={selectedId}
        date={date}
        passed={passed}
        isToday={isToday}
        swipe={swipe}
        slideStyle={slideStyle}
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
        onReschedule={edit}
        onEdit={onEdit}
        onDelete={onDelete}
      />
      {!selectedId && (
        <AddButton
          bottom={buttonBottom}
          theme={theme}
          onPress={() => startDraft(nextFreeStart(tasks, isToday ? now : MORNING))}
        />
      )}
      {undo.deleted && !busy && (
        <UndoBar
          key={undo.deleted.id}
          task={undo.deleted}
          bottom={buttonBottom}
          right={ADD_BUTTON_SIZE + space.m + space.s}
          theme={theme}
          onUndo={undo.undoRemove}
          onExpire={undo.forgetDeleted}
        />
      )}
      <TaskSheet
        draft={draft}
        editing={editing}
        format={format}
        theme={theme}
        bottomInset={insets.bottom}
        onChange={setDraft}
        onSubmit={onSubmit}
        onClose={closeSheet}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { paddingHorizontal: space.m, paddingBottom: space.s },
});
