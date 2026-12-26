import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { addDays, type LocalDate } from '../../domain/day';
import { guessIcon } from '../../domain/guessIcon';
import type { InboxTask } from '../../domain/inbox';
import { type Repeat, sameRepeat, weekdayOf } from '../../domain/routine';
import { fitStart } from '../../domain/schedule';
import type { Draft, Task } from '../../domain/task';
import type { NewTask } from '../../domain/taskList';
import { strings } from '../../strings';
import { dateShort } from '../dates';
import { tick } from '../haptics';
import { taskIcons } from '../taskIcons';
import { blockColors, blockInk, type Theme, type } from '../theme';
import { formatDuration, type TimeFormat } from '../useTimeFormat';
import { BottomSheet } from './BottomSheet';
import { ColorPicker } from './ColorPicker';
import { Extras } from './Extras';
import { OptionRow } from './OptionRow';
import { SheetActions, saveScopes } from './SheetActions';
import { Stepper } from './Stepper';
import { useSheetMotion } from './useSheetMotion';

const START_STEP = 15;
const DURATIONS = [15, 30, 45, 60, 90, 120];
const CLOSED: Shown = {
  draft: { start: 0, duration: 30, color: 'marigold' },
  editing: null,
  item: null,
};

/** What the sheet is about: a new task, one on the day, or one from the inbox. */
interface Shown {
  draft: Draft;
  editing: Task | null;
  item: InboxTask | null;
}

export interface TaskChange {
  task: NewTask;
  /** The day may differ from the one on screen when a task was changed. */
  day: LocalDate;
  repeat: Repeat | null;
  /** Changes the rule from this day on, instead of only this day's task. */
  following: boolean;
}

interface Props {
  /** What is being added or changed, or null when the sheet is closed. */
  draft: Draft | null;
  /** The saved task being changed, or null when adding one. */
  editing: Task | null;
  /** The task from the inbox being planned, or null. */
  item: InboxTask | null;
  /** How the task being changed repeats, or null if it doesn't. */
  savedRepeat: Repeat | null;
  /** The day on screen. */
  date: LocalDate;
  today: LocalDate;
  format: TimeFormat;
  theme: Theme;
  bottomInset: number;
  /** Whether this phone can have reminders. */
  canRemind: boolean;
  onChange: (draft: Draft) => void;
  onSubmit: (change: TaskChange) => void;
  /** Puts the task in the inbox instead, without its time. */
  onKeep: (task: NewTask) => void;
  /** Only for a task from the inbox. One on the day has its own delete button. */
  onDelete: () => void;
  onClose: () => void;
}

/** Adds a task, or changes one that is already in the day. */
export function TaskSheet(props: Props) {
  const { draft, editing, item, savedRepeat, date, today, format, theme } = props;
  const { bottomInset, canRemind } = props;
  const { onChange, onSubmit, onKeep, onDelete, onClose } = props;
  const open = draft !== null;
  // Adding starts with a name. Changing is often about something else.
  const typing = open && editing === null && item === null;
  const motion = useSheetMotion(open, typing, bottomInset);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [title, setTitle] = useState('');
  const [day, setDay] = useState(date);
  const [remind, setRemind] = useState<Task['remind']>(0);
  const [repeat, setRepeat] = useState<Repeat | null>(null);

  // Keeps showing the last task while the sheet slides away.
  const [last, setLast] = useState(CLOSED);
  if (draft && (draft !== last.draft || editing !== last.editing || item !== last.item)) {
    setLast({ draft, editing, item });
  }
  const { draft: shown, editing: original, item: from } = last;
  const before = original ?? from;

  useEffect(() => {
    if (!open) return Keyboard.dismiss();
    const before = editing ?? item;
    setTitle(before?.title ?? '');
    setDay(date);
    setRemind(before ? before.remind : 0);
    setRepeat(savedRepeat);
    if (!before) input.current?.focus();
  }, [open, editing, item, savedRepeat, date]);

  const change = (part: Partial<Draft>) => {
    tick();
    const next = { ...shown, ...part };
    onChange({ ...next, start: fitStart(next.start, next.duration) });
  };

  const changeDay = (next: LocalDate) => {
    tick();
    setDay(next);
  };

  const name = title.trim();
  const guess = guessIcon(name, strings.iconKeywords);
  // A new name only changes the icon if it clearly suggests another one.
  const keepIcon = before && (name === before.title || guess === 'circle');
  const icon = keepIcon ? before.icon : guess;
  const Icon = taskIcons[icon];
  // A task stretched by hand can have any length, so that joins the usual ones.
  const durations = before
    ? [...new Set([...DURATIONS, before.duration])].sort((a, b) => a - b)
    : DURATIONS;
  const task = { ...shown, title: name, icon, remind };
  const submit = (following: boolean) => {
    if (!name) return;
    onSubmit({ task, day: original ? day : date, repeat, following });
  };

  const moved = original !== null && day !== date;
  // A day that was moved has left its rule behind, so only that day can change.
  const strayed = original?.routine != null && original.routine.date !== date;
  const canRepeat = !moved && !strayed && !from;
  // A finished task needs no new time, and a repeating one has its own.
  const canKeep = !moved && !repeat && !original?.done && !original?.routine;
  const scopes = saveScopes({
    adding: original === null,
    savedRepeat,
    changed: canRepeat && !sameRepeat(repeat, savedRepeat),
    single: !canRepeat,
  });

  return (
    <BottomSheet open={open} motion={motion} theme={theme} onClose={onClose}>
      <View style={styles.row}>
        <View style={[styles.badge, { backgroundColor: blockColors[shown.color] }]}>
          <Animated.View key={icon} entering={ZoomIn.springify().damping(13).stiffness(280)}>
            <Icon size={24} color={blockInk} strokeWidth={2.2} />
          </Animated.View>
        </View>
        <TextInput
          ref={input}
          value={title}
          onChangeText={setTitle}
          onFocus={motion.expectKeyboard}
          onSubmitEditing={() => submit(scopes[0].following)}
          submitBehavior="submit"
          returnKeyType="done"
          maxFontSizeMultiplier={1.4}
          placeholder={strings.titlePlaceholder}
          placeholderTextColor={theme.muted}
          selectionColor={theme.now}
          cursorColor={theme.now}
          style={[type.input, styles.input, { color: theme.ink }]}
        />
      </View>
      <View style={[styles.row, styles.apart]}>
        <Stepper
          value={format.time(shown.start)}
          back={strings.earlier}
          forward={strings.later}
          theme={theme}
          onStep={(direction) => change({ start: shown.start + direction * START_STEP })}
        />
        <ColorPicker selected={shown.color} onSelect={(color) => change({ color })} />
      </View>
      <OptionRow
        options={durations}
        selected={shown.duration}
        label={formatDuration}
        theme={theme}
        onSelect={(duration) => change({ duration })}
      />
      {original && (
        <View style={[styles.row, styles.apart]}>
          <Stepper
            value={dateShort(day)}
            back={strings.dayBefore}
            forward={strings.dayAfter}
            theme={theme}
            onStep={(direction) => changeDay(addDays(day, direction))}
          />
          {day !== today && (
            <Pressable
              onPress={() => changeDay(today)}
              accessibilityRole="button"
              hitSlop={8}
              style={styles.today}
            >
              <Text maxFontSizeMultiplier={1.4} style={[type.block, { color: theme.now }]}>
                {strings.today}
              </Text>
            </Pressable>
          )}
        </View>
      )}
      <Extras
        key={`${before?.id} ${open}`}
        remind={canRemind ? remind : undefined}
        repeat={canRepeat ? repeat : undefined}
        weekday={weekdayOf(date)}
        theme={theme}
        onRemind={(next) => {
          tick();
          setRemind(next);
        }}
        onRepeat={(next) => {
          tick();
          setRepeat(next);
        }}
      />
      <SheetActions
        scopes={scopes}
        disabled={!name}
        theme={theme}
        onSave={submit}
        onInbox={canKeep ? () => name && onKeep(task) : undefined}
        onDelete={from ? onDelete : undefined}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  apart: { justifyContent: 'space-between', flexWrap: 'wrap' },
  badge: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: { flex: 1, paddingVertical: 8 },
  today: { paddingHorizontal: 12, paddingVertical: 10 },
});
