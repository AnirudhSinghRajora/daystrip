import Bell from 'lucide-react-native/icons/bell';
import BellOff from 'lucide-react-native/icons/bell-off';
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { REMIND_BEFORE } from '../../domain/reminders';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { type Theme, type } from '../theme';
import { formatDuration } from '../useTimeFormat';
import { OptionRow } from './OptionRow';

const OFF = -1;
const OPTIONS = [OFF, ...REMIND_BEFORE];

const text = strings.reminders;
const short = (minutes: number) =>
  minutes === OFF ? text.off : minutes === 0 ? text.start : formatDuration(minutes);

interface Props {
  remind: Task['remind'];
  theme: Theme;
  onChange: (remind: Task['remind']) => void;
}

/** Says when the reminder comes. The choices only appear when asked for, to keep the sheet short. */
export function ReminderPicker({ remind, theme, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const Icon = remind === null ? BellOff : Bell;
  const summary =
    remind === null ? text.none : remind === 0 ? text.atStart : text.before(formatDuration(remind));
  if (open) {
    return (
      <OptionRow
        options={OPTIONS}
        selected={remind ?? OFF}
        label={short}
        theme={theme}
        onSelect={(minutes) => {
          onChange(minutes === OFF ? null : minutes);
          setOpen(false);
        }}
      />
    );
  }
  return (
    <Pressable
      onPress={() => setOpen(true)}
      accessibilityRole="button"
      accessibilityHint={text.change}
      style={[styles.chip, { backgroundColor: theme.chip }]}
    >
      <Icon size={18} color={theme.ink} strokeWidth={2.4} />
      <Text maxFontSizeMultiplier={1.4} style={[type.body, { color: theme.ink }]}>
        {summary}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
