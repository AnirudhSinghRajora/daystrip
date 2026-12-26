import { getCalendars } from 'expo-localization';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Repeat, Weekday } from '../../domain/routine';
import { strings } from '../../strings';
import { weekdayName, weekdayNameShort } from '../dates';
import { OptionRow } from '../sheet/OptionRow';
import { Stepper } from '../sheet/Stepper';
import { type Theme, type } from '../theme';

const text = strings.repeat;
const MOST_DAYS = 90;

type Kind = 'never' | 'daily' | 'weekly' | 'interval';
const KINDS: readonly Kind[] = ['never', 'daily', 'weekly', 'interval'];

function kindOf(repeat: Repeat | null): Kind {
  if (!repeat) return 'never';
  if ('weekdays' in repeat) return 'weekly';
  return repeat.every === 1 ? 'daily' : 'interval';
}

/** The week in the order this phone shows it. */
const week = (): Weekday[] => {
  const first = (getCalendars()[0]?.firstWeekday ?? 1) - 1;
  return Array.from({ length: 7 }, (_, index) => ((first + index) % 7) as Weekday);
};

export function describeRepeat(repeat: Repeat | null): string {
  if (!repeat) return text.never;
  if ('every' in repeat) return repeat.every === 1 ? text.everyDay : text.everyDays(repeat.every);
  const days = week().filter((day) => repeat.weekdays.includes(day));
  if (days.length === 7) return text.everyDay;
  if (days.length === 5 && !days.includes(0) && !days.includes(6)) return text.workdays;
  return days.map(weekdayNameShort).join(', ');
}

interface Props {
  repeat: Repeat | null;
  /** The day of the week on screen, which a weekly task starts with. */
  weekday: Weekday;
  theme: Theme;
  onChange: (repeat: Repeat | null) => void;
}

export function RepeatOptions({ repeat, weekday, theme, onChange }: Props) {
  const choose = (kind: Kind) => {
    if (kind === kindOf(repeat)) return;
    if (kind === 'never') onChange(null);
    else if (kind === 'weekly') onChange({ weekdays: [weekday] });
    else onChange({ every: kind === 'daily' ? 1 : 2 });
  };
  const toggle = (day: Weekday, chosen: readonly Weekday[]) => {
    const next = chosen.includes(day) ? chosen.filter((other) => other !== day) : [...chosen, day];
    // It has to fall on some day.
    if (next.length > 0) onChange({ weekdays: next });
  };

  return (
    <>
      <OptionRow
        options={KINDS}
        selected={kindOf(repeat)}
        label={(kind) => text.kinds[kind]}
        theme={theme}
        onSelect={choose}
      />
      {repeat && 'weekdays' in repeat && (
        <View style={styles.week}>
          {week().map((day) => {
            const on = repeat.weekdays.includes(day);
            return (
              <Pressable
                key={day}
                onPress={() => toggle(day, repeat.weekdays)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={weekdayName(day)}
                style={[styles.day, { backgroundColor: on ? theme.ink : theme.chip }]}
              >
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.15}
                  style={[type.small, styles.name, { color: on ? theme.ribbon : theme.ink }]}
                >
                  {weekdayNameShort(day)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
      {repeat && 'every' in repeat && repeat.every > 1 && (
        <View style={styles.interval}>
          <Stepper
            value={text.everyDays(repeat.every)}
            back={text.moreOften}
            forward={text.lessOften}
            theme={theme}
            onStep={(step) =>
              onChange({ every: Math.min(Math.max(repeat.every + step, 2), MOST_DAYS) })
            }
          />
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: 'row', gap: 6 },
  day: {
    flex: 1,
    height: 46,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontWeight: '700' },
  interval: { alignItems: 'flex-start' },
});
