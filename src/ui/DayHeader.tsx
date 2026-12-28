import Bell from 'lucide-react-native/icons/bell';
import BellOff from 'lucide-react-native/icons/bell-off';
import Ellipsis from 'lucide-react-native/icons/ellipsis';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { ReminderStatus } from '../../modules/reminders';
import type { CalendarEntry } from '../domain/calendar';
import type { LocalDate } from '../domain/day';
import { minutesAhead } from '../domain/layout';
import type { Task } from '../domain/task';
import { DAY_MINUTES } from '../domain/time';
import { strings } from '../strings';
import { AllDay } from './calendar/AllDay';
import { dayAndMonth, weekday } from './dates';
import { ONE_ROW_TEXT, space, type Theme, type } from './theme';
import { formatDuration } from './useTimeFormat';

/** Beyond this, the header would push the timeline off small screens. */
const MAX_TEXT_SCALE = 1.6;
/** Makes the small icons easy to hit, without reaching over each other. */
const ICON_REACH = { top: 14, bottom: 14, left: 10, right: 10 };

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
  /** Null where this phone can't have reminders. */
  reminders: ReminderStatus | null;
  onToday: () => void;
  onReminders: () => void;
  /** From the phone's calendar. */
  allDay: readonly CalendarEntry[];
  onAllDay: () => void;
  /** Undefined when there is nothing in the menu. */
  onMenu: (() => void) | undefined;
}

export function DayHeader(props: Props) {
  const { date, tasks, passed, isToday, theme, reminders, onToday, onReminders } = props;
  const { allDay, onAllDay, onMenu } = props;
  // Large text gets more lines. Otherwise the timeline would jump on days with an all-day event.
  const flexWrap = useWindowDimensions().fontScale > ONE_ROW_TEXT ? 'wrap' : 'nowrap';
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
          {weekday(date)}
        </Text>
        <View style={styles.side}>
          <Text maxFontSizeMultiplier={MAX_TEXT_SCALE} style={muted}>
            {dayAndMonth(date)}
          </Text>
          {reminders && (
            <Pressable
              onPress={onReminders}
              accessibilityRole="button"
              accessibilityLabel={
                reminders.allowed ? strings.reminders.open : strings.reminders.openBlocked
              }
              hitSlop={ICON_REACH}
            >
              {reminders.allowed ? (
                <Bell size={20} color={theme.muted} strokeWidth={2.4} />
              ) : (
                <BellOff size={20} color={theme.now} strokeWidth={2.4} />
              )}
            </Pressable>
          )}
          {onMenu && (
            <Pressable
              onPress={onMenu}
              accessibilityRole="button"
              accessibilityLabel={strings.more}
              hitSlop={ICON_REACH}
            >
              <Ellipsis size={20} color={theme.muted} strokeWidth={2.4} />
            </Pressable>
          )}
        </View>
      </View>
      <View style={[styles.row, { flexWrap }]}>
        <View style={[styles.summary, { flexWrap }]}>
          <Text maxFontSizeMultiplier={MAX_TEXT_SCALE} style={muted}>
            {summarise(tasks, passed, isToday)}
          </Text>
          <AllDay entries={allDay} theme={theme} onPress={onAllDay} />
        </View>
        {!isToday && (
          <Pressable
            onPress={onToday}
            accessibilityRole="button"
            accessibilityLabel={strings.backToToday}
            hitSlop={12}
          >
            <Text
              maxFontSizeMultiplier={MAX_TEXT_SCALE}
              style={[type.body, styles.link, { color: theme.now }]}
            >
              {strings.today}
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
  summary: { flexShrink: 1, flexDirection: 'row', alignItems: 'center', columnGap: 10 },
  side: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  link: { fontWeight: '700' },
});
