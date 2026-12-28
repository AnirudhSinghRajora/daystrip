import Bell from 'lucide-react-native/icons/bell';
import BellOff from 'lucide-react-native/icons/bell-off';
import ListChecks from 'lucide-react-native/icons/list-checks';
import RepeatIcon from 'lucide-react-native/icons/repeat';
import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Repeat, Weekday } from '../../domain/routine';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { RemindOptions } from '../reminders/RemindOptions';
import { describeRepeat, RepeatOptions } from '../routines/RepeatOptions';
import { type Theme, type } from '../theme';
import { formatDuration } from '../useTimeFormat';
import { type DetailValues, describeDetails } from './Details';

const text = strings.reminders;
const describeRemind = (remind: Task['remind']) =>
  remind === null ? text.none : remind === 0 ? text.atStart : text.before(formatDuration(remind));

interface Props {
  /** Undefined where this phone can't have reminders. */
  remind: Task['remind'] | undefined;
  /** Null for a task that doesn't repeat, undefined where that can't change. */
  repeat: Repeat | null | undefined;
  details: DetailValues;
  /** The day of the week that is on screen. */
  weekday: Weekday;
  theme: Theme;
  onRemind: (remind: Task['remind']) => void;
  onRepeat: (repeat: Repeat | null) => void;
  onDetails: () => void;
}

/** Settings most tasks leave alone. Their choices only open when asked for. */
export function Extras(props: Props) {
  const { remind, repeat, details, weekday, theme, onRemind, onRepeat, onDetails } = props;
  const [open, setOpen] = useState<'remind' | 'repeat' | null>(null);
  const chip = (name: 'remind' | 'repeat' | 'details', Icon: typeof Bell, summary: string) => {
    const on = open === name;
    const color = on ? theme.ribbon : theme.ink;
    return (
      <Pressable
        onPress={() => {
          if (name === 'details') return onDetails();
          // Makes room for the choices.
          Keyboard.dismiss();
          setOpen(on ? null : name);
        }}
        accessibilityRole="button"
        accessibilityState={name === 'details' ? undefined : { expanded: on }}
        accessibilityHint={name === 'details' ? strings.details.hint : text.change}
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

  return (
    <>
      <View style={styles.row}>
        {remind !== undefined &&
          chip('remind', remind === null ? BellOff : Bell, describeRemind(remind))}
        {repeat !== undefined && chip('repeat', RepeatIcon, describeRepeat(repeat))}
        {chip('details', ListChecks, describeDetails(details))}
      </View>
      {open === 'remind' && remind !== undefined && (
        <RemindOptions remind={remind} theme={theme} onChange={onRemind} />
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
