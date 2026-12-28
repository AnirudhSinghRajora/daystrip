import { memo, useCallback, useLayoutEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { TaskStore } from '../data';
import type { LocalDate } from '../domain/day';
import type { InboxTask } from '../domain/inbox';
import { nextFreeStart } from '../domain/schedule';
import type { Task } from '../domain/task';
import { DAY_MINUTES } from '../domain/time';
import { strings } from '../strings';
import { openDay, openEvent } from './calendar/openCalendar';
import { useCalendar } from './calendar/useCalendar';
import { DayButtons } from './DayButtons';
import { DayHeader } from './DayHeader';
import { DayStrip } from './DayStrip';
import { Focus } from './focus/Focus';
import { tick } from './haptics';
import { CarriedTask } from './inbox/CarriedTask';
import { InboxSheet } from './inbox/InboxSheet';
import { useInbox } from './inbox/useInbox';
import { useInboxDrag } from './inbox/useInboxDrag';
import { useReminders } from './reminders/useReminders';
import { DeleteSheet } from './routines/DeleteSheet';
import type { SettingsPanel } from './settings/MainPage';
import { type SettingsPlace, SettingsScreen } from './settings/SettingsScreen';
import { useSetting } from './settings/useSettings';
import { ADD_BUTTON_SIZE } from './sheet/AddButton';
import { TaskSheet } from './sheet/TaskSheet';
import { space, type Theme } from './theme';
import { DayBar } from './timeline/DayBar';
import { Timeline } from './timeline/Timeline';
import { useDayScroll } from './timeline/useDayScroll';
import { useDaySlide } from './timeline/useDaySlide';
import { useMetrics } from './timeline/useMetrics';
import { useBackButton } from './useBackButton';
import { useClock } from './useClock';
import { useSelection } from './useSelection';
import { useTaskEditor } from './useTaskEditor';
import { useTasks } from './useTasks';
import { useTimeFormat } from './useTimeFormat';
import { useViewedDay } from './useViewedDay';
import { useWidget } from './widget/useWidget';

/** Where the add button starts looking for free time on any day but today. */
const MORNING = 9 * 60;

type Panel = 'inbox' | SettingsPanel;

interface Props {
  store: TaskStore;
  theme: Theme;
}

export const DayScreen = memo(function DayScreen({ store, theme }: Props) {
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
  const [place, setPlace] = useState<SettingsPlace | null>(null);
  const openPlace = (next: SettingsPlace) => () => {
    tick();
    setPlace(next);
  };
  const leavePlace = useCallback(
    () => setPlace((current) => (current === 'main' ? null : 'main')),
    [],
  );
  const usualLength = useSetting('usualLength');
  const openInbox = useCallback(() => setPanel('inbox'), []);
  const openPanel = (next: Panel) => () => {
    tick();
    setPanel(next);
  };
  const onWidgetActions = useRef(() => {});
  const syncWidget = useWidget(store, theme, onWidgetActions);
  const { sync: syncReminders } = reminders;
  const onSaved = useCallback(() => {
    syncReminders();
    syncWidget();
  }, [syncReminders, syncWidget]);
  const day = useTasks(store, date, onSaved);
  const { toggleDone, edit, remove, removeFollowing, notice } = day;
  const inbox = useInbox(store, date, day.commit);
  useLayoutEffect(() => {
    onWidgetActions.current = () => {
      day.reload();
      inbox.reload();
      syncReminders();
    };
  });
  const editor = useTaskEditor({
    store,
    date,
    day,
    inbox,
    onBackToInbox: openInbox,
    onRemind: reminders.ask,
  });
  const { draft, editing, tasks, startNew, openTask, close: closeSheet } = editor;
  const calendar = useCalendar(date, syncWidget);
  const { timed: events, allDay } = calendar.day;
  const freeStart = (duration = usualLength) =>
    nextFreeStart([...tasks, ...events], isToday ? now : MORNING, duration);

  const selection = useSelection({
    store,
    date,
    onNew: startNew,
    onOpen: openTask,
    onRemove: remove,
  });
  const { selectedId, select, deleting, setDeleting } = selection;

  const { swipe, slideStyle, goTo } = useDaySlide(
    date,
    useCallback(
      (next: LocalDate) => {
        tick();
        select(null);
        show(next);
      },
      [show, select],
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

  const busy = !!(draft || selectedId || panel || place || landing || deleting);
  const closeTop = useCallback(() => {
    if (panel) setPanel(null);
    else if (place) leavePlace();
    else if (deleting) setDeleting(null);
    else if (draft) closeSheet();
    else select(null);
  }, [draft, deleting, panel, place, leavePlace, closeSheet, select, setDeleting]);
  useBackButton(busy ? closeTop : null);

  return (
    <View style={[styles.screen, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <DayHeader
        date={date}
        tasks={tasks}
        passed={passed}
        isToday={isToday}
        theme={theme}
        remindersOff={reminders.status?.allowed === false}
        onToday={() => goTo(today)}
        onReminders={openPanel('reminders')}
        allDay={allDay}
        onAllDay={() => openDay(date)}
        onSettings={openPlace('main')}
      />
      <DayStrip date={date} today={today} theme={theme} onPick={goTo} />
      <View style={styles.bar}>
        <DayBar
          tasks={tasks}
          events={events}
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
        events={events}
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
        onTapEmpty={selection.onTapEmpty}
        onToggleDone={toggleDone}
        onSelect={select}
        onReschedule={edit}
        onEdit={selection.onEdit}
        onDelete={selection.onDelete}
        onOpenEvent={openEvent}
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
      <Focus
        tasks={isToday ? tasks : null}
        now={now}
        visible={!busy}
        barBottom={buttonBottom}
        topInset={insets.top}
        bottomInset={insets.bottom}
        format={format}
        theme={theme}
        onExtend={(task, duration) => edit(task.id, { duration })}
        onDone={(task) => toggleDone(task.id, false)}
        onSteps={(task, steps) => edit(task.id, { steps })}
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
          select(null);
          editor.submit(change, plannedFor(change.task.start));
        }}
        onKeep={(task) => {
          select(null);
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
          others={[...tasks, ...events]}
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
          select(null);
          if (following) removeFollowing(task);
          else remove(task);
        }}
        onClose={() => setDeleting(null)}
      />
      <SettingsScreen
        place={place}
        panel={panel}
        store={store}
        reminders={reminders}
        calendar={calendar}
        bottomInset={insets.bottom}
        commit={inbox.commit}
        onOpen={openPanel}
        onGo={openPlace}
        onRestored={({ tasks, routines }) => {
          closePanel();
          setPlace(null);
          if ([...tasks, ...routines].some(({ remind }) => remind !== null)) ask();
        }}
        onClosePanel={closePanel}
        onBack={leavePlace}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { paddingHorizontal: space.m, paddingBottom: space.s },
});
