import { Pressable, StyleSheet, Text, View } from 'react-native';
import { addDays, type LocalDate } from '../../domain/day';
import { strings } from '../../strings';
import { dateShort } from '../dates';
import { type Theme, type } from '../theme';
import { Stepper } from './Stepper';

interface Props {
  day: LocalDate;
  today: LocalDate;
  theme: Theme;
  onChange: (day: LocalDate) => void;
}

/** Moves a saved task to another day. */
export function DayRow({ day, today, theme, onChange }: Props) {
  return (
    <View style={styles.row}>
      <Stepper
        value={dateShort(day)}
        back={strings.dayBefore}
        forward={strings.dayAfter}
        theme={theme}
        onStep={(direction) => onChange(addDays(day, direction))}
      />
      {day !== today && (
        <Pressable
          onPress={() => onChange(today)}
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
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  today: { paddingHorizontal: 12, paddingVertical: 10 },
});
