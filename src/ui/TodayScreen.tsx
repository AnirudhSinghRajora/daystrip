import { useCallback, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import type Animated from 'react-native-reanimated';
import {
  scrollTo,
  useAnimatedRef,
  useDerivedValue,
  useScrollOffset,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { minutesAhead } from '../domain/layout';
import { sampleDay } from './sampleDay';
import { TodayHeader } from './TodayHeader';
import { space, useTheme } from './theme';
import { DayBar } from './timeline/DayBar';
import { Timeline } from './timeline/Timeline';
import { useMetrics } from './timeline/useMetrics';
import { useClock } from './useClock';
import { useTimeFormat } from './useTimeFormat';

/** Where the current time sits on screen when the app opens, from the top. */
const NOW_POSITION = 0.33;

export function TodayScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const metrics = useMetrics();
  const format = useTimeFormat();
  const { date, minutes: now } = useClock();
  const tasks = sampleDay;

  const { perMinute } = metrics;
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useScrollOffset(scrollRef);
  const height = useSharedValue(0);
  const visibleFrom = useDerivedValue(() => scrollY.value / perMinute);
  const visibleTo = useDerivedValue(() => (scrollY.value + height.value) / perMinute);

  const opened = useRef(false);
  const onHeight = useCallback(
    (value: number) => {
      height.value = value;
      if (opened.current) return;
      opened.current = true;
      const y = Math.max(0, now * perMinute - value * NOW_POSITION);
      requestAnimationFrame(() => scrollRef.current?.scrollTo({ y, animated: false }));
    },
    [height, now, perMinute, scrollRef],
  );

  const onTravel = useCallback(
    (minute: number) => {
      'worklet';
      scrollTo(scrollRef, 0, Math.max(0, minute * perMinute - height.value / 2), false);
    },
    [height, perMinute, scrollRef],
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <TodayHeader date={date} ahead={minutesAhead(tasks, now)} theme={theme} />
      <View style={styles.bar}>
        <DayBar
          tasks={tasks}
          now={now}
          theme={theme}
          visibleFrom={visibleFrom}
          visibleTo={visibleTo}
          onTravel={onTravel}
        />
      </View>
      <Timeline
        tasks={tasks}
        now={now}
        metrics={metrics}
        format={format}
        theme={theme}
        bottomInset={insets.bottom + space.m}
        scrollRef={scrollRef}
        onHeight={onHeight}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { paddingHorizontal: space.m, paddingBottom: space.s },
});
