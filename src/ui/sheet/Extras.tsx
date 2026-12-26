import Bell from 'lucide-react-native/icons/bell';
import BellOff from 'lucide-react-native/icons/bell-off';
import RepeatIcon from 'lucide-react-native/icons/repeat';
import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import { REMIND_BEFORE } from '../../domain/reminders';
import type { Repeat, Weekday } from '../../domain/routine';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { describeRepeat, RepeatOptions } from '../routines/RepeatOptions';
import { type Theme, type } from '../theme';
import { formatDuration } from '../useTimeFormat';
import { OptionRow } from './OptionRow';

const OFF = -1;
const REMIND_OPTIONS = [OFF, ...REMIND_BEFORE];

const text = strings.reminders;
const remindOption = (minutes: number) =>
  minutes === OFF ? text.off : minutes === 0 ? text.start : formatDuration(minutes);
const describeRemind = (remind: Task['remind']) =>
  remind === null ? text.none : remind === 0 ? text.atStart : text.before(formatDuration(remind));

interface Props {
  /** Undefined where this phone can't have reminders. */
  remind: Task['remind'] | undefined;
  /** Null for a task that doesn't repeat, undefined where that can't change. */
  repeat: Repeat | null | undefined;
  /** The day of the week that is on screen. */
  weekday: Weekday;
  theme: Theme;
  onRemind: (remind: Task['remind']) => void;
  onRepeat: (repeat: Repeat | null) => void;
}

/** Settings most tasks leave alone. Their choices only open when asked for. */
export function Extras({ remind, repeat, weekday, theme, onRemind, onRepeat }: Props) {
  const [open, setOpen] = useState<'remind' | 'repeat' | null>(null);
  const chip = (name: 'remind' | 'repeat', Icon: typeof Bell, summary: string) => {
    const on = open === name;
    const color = on ? theme.ribbon : theme.ink;
    return (
      <Pressable
        onPress={() => {
          // Makes room for the choices.
          Keyboard.dismiss();
          setOpen(on ? null : name);
        }}
        accessibilityRole="button"
        accessibilityState={{ expanded: on }}
        accessibilityHint={text.change}
        style={[styles.chip, { backgroundColor: on ? theme.ink : theme.chip }]}
      >
        <Icon size={17} color={color} strokeWidth={2.4} />
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.4}
          style={[type.body, styles.summary, { color }]}
        >
          {summary}
        </Text>
      </Pressable>
    );
  };

  if (remind === undefined && repeat === undefined) return null;
  return (
    <>
      <View style={styles.row}>
        {remind !== undefined &&
          chip('remind', remind === null ? BellOff : Bell, describeRemind(remind))}
        {repeat !== undefined && chip('repeat', RepeatIcon, describeRepeat(repeat))}
      </View>
      {open === 'remind' && remind !== undefined && (
        <OptionRow
          options={REMIND_OPTIONS}
          selected={remind ?? OFF}
          label={remindOption}
          theme={theme}
          onSelect={(minutes) => onRemind(minutes === OFF ? null : minutes)}
        />
      )}
      {open === 'repeat' && repeat !== undefined && (
        <RepeatOptions repeat={repeat} weekday={weekday} theme={theme} onChange={onRepeat} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexGrow: 1,
    height: 46,
    paddingHorizontal: 13,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  summary: { flexShrink: 1 },
});
