import { Pressable, StyleSheet, Text, View } from 'react-native';
import { type LocalDate, noonOf } from '../domain/day';
import { minutesAhead } from '../domain/layout';
import type { Task } from '../domain/task';
import { DAY_MINUTES } from '../domain/time';
import { strings } from '../strings';
import { space, type Theme, type } from './theme';
import { formatDuration } from './useTimeFormat';

/** Beyond this, the header would push the timeline off small screens. */
const MAX_TEXT_SCALE = 1.6;

// Creating one is slow, so they are kept.
const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'long' });
const dayAndMonth = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'long' });

/** One line about the day. A past day only counts what got done. */
function summarise(tasks: readonly Task[], passed: number, isToday: boolean): string {
  if (tasks.length === 0) return passed === DAY_MINUTES ? strings.emptyPast : strings.emptyDay;
  const ahead = minutesAhead(tasks, passed);
  if (ahead > 0) return strings.plannedAhead(formatDuration(ahead), isToday);
  if (isToday) return strings.nothingAhead;
  return strings.doneCount(tasks.filter((task) => task.done).length);
}

interface Props {
  date: LocalDate;
  tasks: readonly Task[];
  /** Minutes of this day that have gone by: none on a later day, all on an earlier one. */
  passed: number;
  isToday: boolean;
  theme: Theme;
  onToday: () => void;
}

export function DayHeader({ date, tasks, passed, isToday, theme, onToday }: Props) {
  const noon = noonOf(date);
  const muted = [type.body, { color: theme.muted }];
  return (
    <View style={styles.header}>
      <View style={styles.row}>
        <Text
          accessibilityRole="header"
          accessibilityLiveRegion="polite"
          maxFontSizeMultiplier={MAX_TEXT_SCALE}
          style={[type.title, { color: theme.ink }]}
        >
          {weekday.format(noon)}
        </Text>
        <Text maxFontSizeMultiplier={MAX_TEXT_SCALE} style={muted}>
          {dayAndMonth.format(noon)}
        </Text>
      </View>
      <View style={styles.row}>
        <Text maxFontSizeMultiplier={MAX_TEXT_SCALE} style={muted}>
          {summarise(tasks, passed, isToday)}
        </Text>
        {!isToday && (
          <Pressable onPress={onToday} accessibilityRole="button" hitSlop={12}>
            <Text
              maxFontSizeMultiplier={MAX_TEXT_SCALE}
              style={[type.body, styles.link, { color: theme.now }]}
            >
              {strings.backToToday}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space.m, paddingVertical: space.s },
  // Wraps the date onto its own line when large text leaves no room beside the day.
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: space.m,
  },
  link: { fontWeight: '700' },
});
