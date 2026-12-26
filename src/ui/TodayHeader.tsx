import { StyleSheet, Text, View } from 'react-native';
import { type LocalDate, noonOf } from '../domain/day';
import { space, type Theme, type } from './theme';

interface Props {
  date: LocalDate;
  theme: Theme;
}

export function TodayHeader({ date, theme }: Props) {
  const noon = noonOf(date);
  return (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={[type.title, { color: theme.ink }]}>
        {noon.toLocaleDateString(undefined, { weekday: 'long' })}
      </Text>
      <Text style={[type.body, { color: theme.muted }]}>
        {noon.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Wraps the date onto its own line when large text leaves no room beside the day.
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: space.m,
    paddingHorizontal: space.m,
    paddingVertical: space.s,
  },
});
