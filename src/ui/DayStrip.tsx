import { memo, useLayoutEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { addDays, daysBetween, type LocalDate, noonOf } from '../domain/day';
import { clamp } from '../domain/time';
import { SPRING, space, type Theme, type } from './theme';

const HEIGHT = 50;
const VISIBLE = 7;
/** Days drawn on each side: half the strip, and as far as one tap or a week can slide it. */
const AROUND = 10;
const OFFSETS = Array.from({ length: AROUND * 2 + 1 }, (_, index) => index - AROUND);
const MAX_TEXT_SCALE = 1.3;

// Creating one is slow, so they are kept.
const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
const full = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

interface DayProps {
  date: LocalDate;
  left: number;
  width: number;
  selected: boolean;
  today: boolean;
  theme: Theme;
  onPick: (date: LocalDate) => void;
}

const Day = memo(function Day(props: DayProps) {
  const { date, left, width, selected, today, theme, onPick } = props;
  const noon = noonOf(date);
  const color = selected ? theme.background : today ? theme.now : theme.ink;
  return (
    <Pressable
      onPress={() => onPick(date)}
      accessibilityRole="button"
      accessibilityLabel={full.format(noon)}
      accessibilityState={{ selected }}
      style={[styles.day, { left, width }]}
    >
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={MAX_TEXT_SCALE}
        style={[type.label, { color: selected ? theme.background : theme.muted }]}
      >
        {weekday.format(noon)}
      </Text>
      <Text maxFontSizeMultiplier={MAX_TEXT_SCALE} style={[type.block, { color }]}>
        {noon.getDate()}
      </Text>
      {today && <View style={[styles.today, { backgroundColor: color }]} />}
    </Pressable>
  );
});

interface Props {
  date: LocalDate;
  today: LocalDate;
  theme: Theme;
  onPick: (date: LocalDate) => void;
}

/** The days around the one on screen, which is always in the middle. */
export function DayStrip({ date, today, theme, onPick }: Props) {
  const screen = useWindowDimensions();
  const width = (screen.width - space.s * 2) / VISIBLE;
  const height = HEIGHT * clamp(screen.fontScale, 1, MAX_TEXT_SCALE);
  // Days have fixed places counted from the first one shown, and the row moves under the marker.
  const [origin] = useState(date);
  const index = daysBetween(origin, date);
  const position = useSharedValue(index);
  const previous = useRef(index);
  useLayoutEffect(() => {
    const near = Math.abs(index - previous.current) <= VISIBLE;
    previous.current = index;
    position.value = near ? withSpring(index, SPRING) : index;
  }, [index, position]);

  const middle = (VISIBLE - 1) / 2;
  const row = useAnimatedStyle(() => ({
    transform: [{ translateX: (middle - position.value) * width }],
  }));

  return (
    <View style={[styles.strip, { height }]}>
      <View
        style={[
          styles.marker,
          { left: middle * width + 4, width: width - 8, backgroundColor: theme.ink },
        ]}
      />
      <Animated.View style={[StyleSheet.absoluteFill, row]}>
        {OFFSETS.map((offset) => {
          const day = addDays(date, offset);
          return (
            <Day
              key={day}
              date={day}
              left={(index + offset) * width}
              width={width}
              selected={offset === 0}
              today={day === today}
              theme={theme}
              onPick={onPick}
            />
          );
        })}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { marginHorizontal: space.s, marginBottom: 4, overflow: 'hidden' },
  marker: { position: 'absolute', top: 0, bottom: 0, borderRadius: 15 },
  day: { position: 'absolute', top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  today: { position: 'absolute', bottom: 4, width: 14, height: 2.5, borderRadius: 2 },
});
