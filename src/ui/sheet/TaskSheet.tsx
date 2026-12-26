import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { addDays, type LocalDate } from '../../domain/day';
import { guessIcon } from '../../domain/guessIcon';
import { fitStart } from '../../domain/schedule';
import type { Draft, Task } from '../../domain/task';
import type { NewTask } from '../../domain/taskList';
import { strings } from '../../strings';
import { dateShort } from '../dates';
import { tick } from '../haptics';
import { taskIcons } from '../taskIcons';
import { blockColors, blockInk, space, type Theme, type } from '../theme';
import { formatDuration, type TimeFormat } from '../useTimeFormat';
import { ColorPicker } from './ColorPicker';
import { OptionRow } from './OptionRow';
import { Stepper } from './Stepper';
import { useSheetMotion } from './useSheetMotion';

const START_STEP = 15;
const DURATIONS = [15, 30, 45, 60, 90, 120];
const CLOSED = { draft: { start: 0, duration: 30, color: 'marigold' }, editing: null } as const;

interface Props {
  /** What is being added or changed, or null when the sheet is closed. */
  draft: Draft | null;
  /** The saved task being changed, or null when adding one. */
  editing: Task | null;
  /** The day on screen. */
  date: LocalDate;
  today: LocalDate;
  format: TimeFormat;
  theme: Theme;
  bottomInset: number;
  onChange: (draft: Draft) => void;
  /** The day may differ from the one on screen when a task was changed. */
  onSubmit: (task: NewTask, day: LocalDate) => void;
  onClose: () => void;
}

/** Adds a task, or changes one that is already in the day. */
export function TaskSheet(props: Props) {
  const { draft, editing, date, today, format, theme, bottomInset, onChange, onSubmit, onClose } =
    props;
  const open = draft !== null;
  // Adding starts with a name. Changing is often about something else.
  const typing = open && editing === null;
  const motion = useSheetMotion(open, typing, bottomInset);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [title, setTitle] = useState('');
  const [day, setDay] = useState(date);

  // Keeps showing the last task while the sheet slides away.
  const [last, setLast] = useState<{ draft: Draft; editing: Task | null }>(CLOSED);
  if (draft && (draft !== last.draft || editing !== last.editing)) setLast({ draft, editing });
  const { draft: shown, editing: original } = last;

  useEffect(() => {
    if (!open) return Keyboard.dismiss();
    setTitle(editing?.title ?? '');
    setDay(date);
    if (!editing) input.current?.focus();
  }, [open, editing, date]);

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
  const keepIcon = original && (name === original.title || guess === 'circle');
  const icon = keepIcon ? original.icon : guess;
  const Icon = taskIcons[icon];
  // A task stretched by hand can have any length, so that joins the usual ones.
  const durations = original
    ? [...new Set([...DURATIONS, original.duration])].sort((a, b) => a - b)
    : DURATIONS;
  const submit = () => {
    if (name) onSubmit({ ...shown, title: name, icon }, original ? day : date);
  };

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents={open ? 'auto' : 'none'}
      accessibilityViewIsModal={open}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? 'yes' : 'no-hide-descendants'}
    >
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, motion.backdrop]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={strings.close}
        />
      </Animated.View>
      <Animated.View
        onLayout={motion.onLayout}
        style={[styles.sheet, { backgroundColor: theme.ribbon }, motion.sheet]}
      >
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
            onSubmitEditing={submit}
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
        <Pressable
          onPress={submit}
          disabled={!name}
          accessibilityRole="button"
          accessibilityState={{ disabled: !name }}
          style={[styles.add, { backgroundColor: name ? theme.now : theme.chip }]}
        >
          <Text style={[type.block, { color: name ? theme.onNow : theme.muted }]}>
            {original ? strings.save : strings.addToDay}
          </Text>
        </Pressable>
        <View style={[styles.below, { backgroundColor: theme.ribbon }]} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: '#04100B' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 18,
    paddingHorizontal: space.m,
    gap: 14,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  // Fills the gap under the sheet while the keyboard is still on its way.
  below: { position: 'absolute', left: 0, right: 0, bottom: -600, height: 600 },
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
  add: { height: 54, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
