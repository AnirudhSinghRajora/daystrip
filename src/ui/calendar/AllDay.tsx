import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { CalendarEntry } from '../../domain/calendar';
import { strings } from '../../strings';
import { type Theme, type } from '../theme';

const text = strings.calendar;
const titleOf = (entry: CalendarEntry) => entry.title || text.untitled;

interface Props {
  entries: readonly CalendarEntry[];
  theme: Theme;
  onPress: () => void;
}

/** What lasts all day, beside the day's summary, where it doesn't push the timeline down. */
export function AllDay({ entries, theme, onPress }: Props) {
  const [first, ...others] = entries;
  if (!first) return null;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={text.allDaySpoken(entries.map(titleOf).join(', '))}
      accessibilityHint={text.hint}
      hitSlop={{ top: 8, bottom: 8 }}
      style={[styles.chip, { backgroundColor: theme.ribbon }]}
    >
      <View style={[styles.stripe, { backgroundColor: first.color }]} />
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.6}
        style={[type.label, styles.title, { color: theme.ink }]}
      >
        {text.allDay(titleOf(first), others.length)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { flexShrink: 1, flexDirection: 'row', borderRadius: 6, overflow: 'hidden' },
  stripe: { width: 4 },
  title: { flexShrink: 1, paddingLeft: 6, paddingRight: 8, paddingVertical: 2 },
});
