import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { TaskStore } from '../data';
import type { LocalDate } from '../domain/day';
import type { InboxTask } from '../domain/inbox';
import { nextFreeStart, startAt } from '../domain/schedule';
import type { Task } from '../domain/task';
import { DAY_MINUTES } from '../domain/time';
import { strings } from '../strings';
import { BackupSheet } from './backup/BackupSheet';
import { canBackUp } from './backup/useBackup';
import { DayButtons } from './DayButtons';
import { DayHeader } from './DayHeader';
import { DayStrip } from './DayStrip';
import { tick } from './haptics';
import { CarriedTask } from './inbox/CarriedTask';
import { InboxSheet } from './inbox/InboxSheet';
import { useInbox } from './inbox/useInbox';
import { useInboxDrag } from './inbox/useInboxDrag';
import { RemindersSheet } from './reminders/RemindersSheet';
import { useReminders } from './reminders/useReminders';
import { DeleteSheet } from './routines/DeleteSheet';
import { ADD_BUTTON_SIZE } from './sheet/AddButton';
import { TaskSheet } from './sheet/TaskSheet';
import { space, useTheme } from './theme';
import { DayBar } from './timeline/DayBar';
import { Timeline } from './timeline/Timeline';
import { useDayScroll } from './timeline/useDayScroll';
import { useDaySlide } from './timeline/useDaySlide';
import { useMetrics } from './timeline/useMetrics';
import { useBackButton } from './useBackButton';
import { useClock } from './useClock';
import { useTaskEditor } from './useTaskEditor';
import { useTasks } from './useTasks';
import { useTimeFormat } from './useTimeFormat';
import { useViewedDay } from './useViewedDay';

/** Where the add button starts looking for free time on any day but today. */
const MORNING = 9 * 60;

type Panel = 'reminders' | 'inbox' | 'backup';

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
  const [panel, setPanel] = useState<Panel | null>(null);
  const closePanel = useCallback(() => setPanel(null), []);
  const openInbox = useCallback(() => setPanel('inbox'), []);
  const openPanel = (next: Panel) => () => {
    tick();
    setPanel(next);
  };
  const day = useTasks(store, date, reminders.sync);
  const { toggleDone, edit, remove, removeFollowing, notice } = day;
  const inbox = useInbox(store, date, day.commit);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  /** A repeating task, while asking how much of it to delete. */
  const [deleting, setDeleting] = useState<Task | null>(null);
  const editor = useTaskEditor({
    store,
    date,
    day,
    inbox,
    onBackToInbox: openInbox,
    onRemind: reminders.ask,
  });
  const { draft, editing, tasks, startNew, openTask, close: closeSheet } = editor;
  const freeStart = (duration?: number) => nextFreeStart(tasks, isToday ? now : MORNING, duration);

  // With a task selected, a tap beside it just lets go of it.
  const onTapEmpty = useCallback(
    (minute: number) => (selectedId ? setSelectedId(null) : startNew(startAt(minute))),
    [selectedId, startNew],
  );
  const onEdit = useCallback(
    (task: Task) => {
      setSelectedId(task.id);
      openTask(task);
    },
    [openTask],
  );
  const onDelete = useCallback(
    (task: Task) => {
      tick();
      const { routine } = task;
      // A day that was moved, or outlived its rule, has no following days to ask about.
      if (routine?.date === date && store.routine(routine.id, date)) return setDeleting(task);
      setSelectedId(null);
      remove(task);
    },
    [date, remove, store],
  );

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

  const buttonBottom = insets.bottom + space.m;
  const bottomInset = buttonBottom + ADD_BUTTON_SIZE + space.m;
  const { scrollRef, scrollY, visibleFrom, visibleTo, onHeight, onTravel } = useDayScroll(
    metrics.perMinute,
    now,
  );
  const plannedFor = useCallback(
    (start: number) => strings.inbox.planned(format.time(start)),
    [format],
  );
  const { plan } = inbox;
  const { ask } = reminders;
  const { landing, lifted, controls } = useInboxDrag({
    metrics,
    scrollRef,
    scrollY,
    bottomInset,
    onGrab: closePanel,
    onDrop: useCallback(
      (item: InboxTask, task: Task) => {
        plan(item, task, plannedFor(task.start));
        if (task.remind !== null) ask();
      },
      [plan, plannedFor, ask],
    ),
    onCancel: openInbox,
  });

  const busy = !!(draft || selectedId || panel || landing || deleting);
  const closeTop = useCallback(() => {
    if (panel) setPanel(null);
    else if (deleting) setDeleting(null);
    else if (draft) closeSheet();
    else setSelectedId(null);
  }, [draft, deleting, panel, closeSheet]);
  useBackButton(busy ? closeTop : null);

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
        onReminders={openPanel('reminders')}
        onBackup={canBackUp ? openPanel('backup') : undefined}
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
        landing={landing}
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
        bottomInset={bottomInset}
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
      <DayButtons
        visible={!selectedId && !landing}
        notice={busy ? null : notice}
        waiting={inbox.items.length}
        bottom={buttonBottom}
        theme={theme}
        onInbox={openPanel('inbox')}
        onAdd={() => startNew(freeStart())}
        onNoticeExpire={day.dismissNotice}
      />
      <TaskSheet
        draft={draft}
        editing={editing}
        item={editor.item}
        savedRepeat={editor.savedRepeat}
        date={date}
        today={today}
        format={format}
        theme={theme}
        bottomInset={insets.bottom}
        canRemind={reminders.status !== null}
        onChange={editor.change}
        onSubmit={(change) => {
          setSelectedId(null);
          editor.submit(change, plannedFor(change.task.start));
        }}
        onKeep={(task) => {
          setSelectedId(null);
          editor.keep(task);
        }}
        onDelete={editor.deleteItem}
        onClose={closeSheet}
      />
      <InboxSheet
        open={panel === 'inbox'}
        items={inbox.items}
        carriedId={landing?.id}
        theme={theme}
        bottomInset={insets.bottom}
        controls={controls}
        onAdd={(task) => inbox.add(task, true)}
        onPick={(item) => {
          closePanel();
          editor.openItem(item, freeStart(item.duration));
        }}
        onDelete={inbox.remove}
        onClose={closePanel}
      />
      {landing && (
        <CarriedTask
          task={landing}
          others={tasks}
          lifted={lifted}
          metrics={metrics}
          format={format}
          theme={theme}
        />
      )}
      <DeleteSheet
        task={deleting}
        theme={theme}
        bottomInset={insets.bottom}
        onDelete={(task, following) => {
          setDeleting(null);
          setSelectedId(null);
          if (following) removeFollowing(task);
          else remove(task);
        }}
        onClose={() => setDeleting(null)}
      />
      {reminders.status && (
        <RemindersSheet
          open={panel === 'reminders'}
          status={reminders.status}
          theme={theme}
          bottomInset={insets.bottom}
          onAllow={() => reminders.ask(true)}
          onTest={reminders.sendTest}
          onClose={closePanel}
        />
      )}
      <BackupSheet
        open={panel === 'backup'}
        store={store}
        theme={theme}
        bottomInset={insets.bottom}
        commit={inbox.commit}
        onRestored={({ tasks, routines }) => {
          closePanel();
          if ([...tasks, ...routines].some(({ remind }) => remind !== null)) ask();
        }}
        onClose={closePanel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { paddingHorizontal: space.m, paddingBottom: space.s },
});
