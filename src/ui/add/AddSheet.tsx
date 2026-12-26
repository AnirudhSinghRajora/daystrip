import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { guessIcon } from '../../domain/guessIcon';
import { fitStart } from '../../domain/schedule';
import type { TaskColor } from '../../domain/task';
import type { NewTask } from '../../domain/taskList';
import { strings } from '../../strings';
import { tick } from '../haptics';
import { taskIcons } from '../taskIcons';
import { blockColors, blockInk, space, type Theme, type } from '../theme';
import { formatDuration, type TimeFormat } from '../useTimeFormat';
import { ColorPicker } from './ColorPicker';
import { OptionRow } from './OptionRow';
import { StartStepper } from './StartStepper';
import { useSheetMotion } from './useSheetMotion';

const DURATIONS = [15, 30, 45, 60, 90, 120];

export interface Draft {
  start: number;
  duration: number;
  color: TaskColor;
}

interface Props {
  /** The task being added, or null when the sheet is closed. */
  draft: Draft | null;
  format: TimeFormat;
  theme: Theme;
  bottomInset: number;
  onChange: (draft: Draft) => void;
  onAdd: (task: NewTask) => void;
  onClose: () => void;
}

export function AddSheet({ draft, format, theme, bottomInset, onChange, onAdd, onClose }: Props) {
  const open = draft !== null;
  const motion = useSheetMotion(open, bottomInset);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [title, setTitle] = useState('');

  // Keeps showing the last draft while the sheet slides away.
  const [shown, setShown] = useState<Draft>({ start: 0, duration: 30, color: 'marigold' });
  if (draft && draft !== shown) setShown(draft);

  useEffect(() => {
    if (open) {
      setTitle('');
      input.current?.focus();
    } else {
      Keyboard.dismiss();
    }
  }, [open]);

  const change = (part: Partial<Draft>) => {
    tick();
    const next = { ...shown, ...part };
    onChange({ ...next, start: fitStart(next.start, next.duration) });
  };

  const icon = guessIcon(title, strings.iconKeywords);
  const Icon = taskIcons[icon];
  const name = title.trim();
  const submit = () => {
    if (name) onAdd({ ...shown, title: name, icon });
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
      <Animated.View style={[styles.sheet, { backgroundColor: theme.ribbon }, motion.sheet]}>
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
          <StartStepper
            time={format.time(shown.start)}
            theme={theme}
            onStep={(minutes) => change({ start: shown.start + minutes })}
          />
          <ColorPicker selected={shown.color} onSelect={(color) => change({ color })} />
        </View>
        <OptionRow
          options={DURATIONS}
          selected={shown.duration}
          label={formatDuration}
          theme={theme}
          onSelect={(duration) => change({ duration })}
        />
        <Pressable
          onPress={submit}
          disabled={!name}
          accessibilityRole="button"
          accessibilityState={{ disabled: !name }}
          style={[styles.add, { backgroundColor: name ? theme.now : theme.chip }]}
        >
          <Text style={[type.block, { color: name ? theme.onNow : theme.muted }]}>
            {strings.addToDay}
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
  add: { height: 54, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
