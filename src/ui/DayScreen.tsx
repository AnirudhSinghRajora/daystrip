import { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { TaskStore } from '../data';
import type { LocalDate } from '../domain/day';
import { DEFAULT_DURATION, nextFreeStart, startAt } from '../domain/schedule';
import { type Draft, TASK_COLORS, type Task } from '../domain/task';
import type { NewTask } from '../domain/taskList';
import { DAY_MINUTES } from '../domain/time';
import { strings } from '../strings';
import { DayHeader } from './DayHeader';
import { DayStrip } from './DayStrip';
import { dateShort } from './dates';
import { settle, tick } from './haptics';
import { RemindersSheet } from './reminders/RemindersSheet';
import { useReminders } from './reminders/useReminders';
import { ADD_BUTTON_SIZE, AddButton } from './sheet/AddButton';
import { TaskSheet } from './sheet/TaskSheet';
import { space, useTheme } from './theme';
import { DayBar } from './timeline/DayBar';
import { Timeline } from './timeline/Timeline';
import { UndoBar } from './timeline/UndoBar';
import { useDayScroll } from './timeline/useDayScroll';
import { useDaySlide } from './timeline/useDaySlide';
import { useMetrics } from './timeline/useMetrics';
import { useClock } from './useClock';
import { useTasks } from './useTasks';
import { useTimeFormat } from './useTimeFormat';
import { useViewedDay } from './useViewedDay';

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
  const reminders = useReminders(store, format);
  const [showReminders, setShowReminders] = useState(false);
  const {
    tasks: saved,
    add,
    toggleDone,
    edit,
    remove,
    moveTo,
    ...undo
  } = useTasks(store, date, reminders.sync);
  const { departure } = undo;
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
  const onSubmit = (task: NewTask, day: LocalDate) => {
    if (editing) {
      if (day === date) {
        settle();
        edit(editing.id, task);
      } else {
        moveTo(editing.id, task, day);
      }
      setSelectedId(null);
    } else {
      add(task);
    }
    closeSheet();
    if (task.remind !== null) reminders.ask();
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

  const busy = draft !== null || selectedId !== null || showReminders;
  useEffect(() => {
    if (!busy) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (showReminders) setShowReminders(false);
      else if (draft) closeSheet();
      else setSelectedId(null);
      return true;
    });
    return () => back.remove();
  }, [busy, draft, showReminders, closeSheet]);

  const buttonBottom = insets.bottom + space.m;
  const { scrollRef, scrollY, visibleFrom, visibleTo, onHeight, onTravel } = useDayScroll(
    metrics.perMinute,
    now,
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <DayHeader
        date={date}
        tasks={tasks}
        passed={passed}
        isToday={isToday}
        theme={theme}
        reminders={reminders.status}
        onToday={() => goTo(today)}
        onReminders={() => {
          tick();
          setShowReminders(true);
        }}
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
      {departure && !busy && (
        <UndoBar
          key={departure.task.id}
          message={
            departure.to
              ? strings.moved(dateShort(departure.to))
              : strings.deleted(departure.task.title)
          }
          bottom={buttonBottom}
          right={ADD_BUTTON_SIZE + space.m + space.s}
          theme={theme}
          onUndo={undo.undoDeparture}
          onExpire={undo.forgetDeparture}
        />
      )}
      <TaskSheet
        draft={draft}
        editing={editing}
        date={date}
        today={today}
        format={format}
        theme={theme}
        bottomInset={insets.bottom}
        canRemind={reminders.status !== null}
        onChange={setDraft}
        onSubmit={onSubmit}
        onClose={closeSheet}
      />
      {reminders.status && (
        <RemindersSheet
          open={showReminders}
          status={reminders.status}
          theme={theme}
          bottomInset={insets.bottom}
          onAllow={() => reminders.ask(true)}
          onTest={reminders.sendTest}
          onClose={() => setShowReminders(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { paddingHorizontal: space.m, paddingBottom: space.s },
});
