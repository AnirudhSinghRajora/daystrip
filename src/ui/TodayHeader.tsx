import { StyleSheet, Text, View } from 'react-native';
import { type LocalDate, noonOf } from '../domain/day';
import { strings } from '../strings';
import { space, type Theme, type } from './theme';
import { formatDuration } from './useTimeFormat';

/** Beyond this, the header would push the timeline off small screens. */
const MAX_TEXT_SCALE = 1.6;

interface Props {
  date: LocalDate;
  /** The day has no tasks at all. */
  empty: boolean;
  /** Minutes of unfinished tasks still to come. */
  ahead: number;
  theme: Theme;
}

export function TodayHeader({ date, empty, ahead, theme }: Props) {
  const noon = noonOf(date);
  const summary = ahead > 0 ? strings.plannedAhead(formatDuration(ahead)) : strings.nothingAhead;
  const muted = [type.body, { color: theme.muted }];
  return (
    <View style={styles.header}>
      <View style={styles.row}>
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={MAX_TEXT_SCALE}
          style={[type.title, { color: theme.ink }]}
        >
          {noon.toLocaleDateString(undefined, { weekday: 'long' })}
        </Text>
        <Text maxFontSizeMultiplier={MAX_TEXT_SCALE} style={muted}>
          {noon.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}
        </Text>
      </View>
      <Text maxFontSizeMultiplier={MAX_TEXT_SCALE} style={muted}>
        {empty ? strings.emptyDay : summary}
      </Text>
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
});
