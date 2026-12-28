import { memo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { Span } from '../../domain/layout';
import type { Task } from '../../domain/task';
import { clamp, DAY_MINUTES } from '../../domain/time';
import { step } from '../haptics';
import { blockColors, type Theme } from '../theme';

interface Props {
  tasks: readonly Task[];
  /** From the phone's calendar. */
  events: readonly Span[];
  /** Minutes of the day that have gone by. */
  passed: number;
  isToday: boolean;
  theme: Theme;
  /** The part of the day on screen, in minutes. */
  visibleFrom: SharedValue<number>;
  visibleTo: SharedValue<number>;
  /** Runs on the UI thread, with the minute to centre on. */
  onTravel: (minute: number) => void;
}

/** The whole day at a glance. The frame marks what's on screen. Drag it to travel. */
export const DayBar = memo(function DayBar(props: Props) {
  const { tasks, events, passed, isToday, theme, visibleFrom, visibleTo, onTravel } = props;
  const [width, setWidth] = useState(0);
  const hour = useSharedValue(-1);

  const travel = (x: number) => {
    'worklet';
    if (width === 0) return;
    const minute = clamp(x / width, 0, 1) * DAY_MINUTES;
    onTravel(minute);
    const nextHour = Math.floor(minute / 60);
    if (nextHour === hour.value) return;
    hour.value = nextHour;
    scheduleOnRN(step);
  };
  const pan = usePanGesture({
    minDistance: 0,
    hitSlop: { top: 10, bottom: 10 },
    onActivate: (event) => {
      'worklet';
      travel(event.x);
    },
    onUpdate: (event) => {
      'worklet';
      travel(event.x);
    },
  });

  const frame = useAnimatedStyle(() => {
    const from = clamp(visibleFrom.value / DAY_MINUTES, 0, 1);
    const to = clamp(visibleTo.value / DAY_MINUTES, 0, 1);
    return { left: from * width, width: Math.max((to - from) * width, 8) };
  });
  const x = (minutes: number) => (minutes / DAY_MINUTES) * width;

  // Hidden from screen readers, which can already reach every task in the timeline.
  return (
    <GestureDetector gesture={pan}>
      <View
        style={styles.touch}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <View style={[styles.bar, { backgroundColor: theme.ribbon }]}>
          <View style={[styles.elapsed, { width: x(passed), backgroundColor: theme.elapsed }]} />
          {events.map(({ id, start, duration }) => (
            <View
              key={id}
              style={[
                styles.task,
                styles.event,
                { left: x(start), width: Math.max(x(duration) - 1, 4), borderColor: theme.muted },
              ]}
            />
          ))}
          {tasks.map((task) => (
            <View
              key={task.id}
              style={[
                styles.task,
                {
                  left: x(task.start),
                  width: Math.max(x(task.duration) - 1, 2),
                  backgroundColor: blockColors[task.color],
                  opacity: task.done ? 0.35 : 1,
                },
              ]}
            />
          ))}
          {isToday && (
            <View style={[styles.now, { left: x(passed) - 1, backgroundColor: theme.now }]} />
          )}
        </View>
        <Animated.View style={[styles.frame, { borderColor: theme.ink }, frame]} />
      </View>
    </GestureDetector>
  );
});

const styles = StyleSheet.create({
  touch: { height: 34, justifyContent: 'center' },
  bar: { height: 24, borderRadius: 7, overflow: 'hidden' },
  elapsed: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  task: { position: 'absolute', top: 5, bottom: 5, borderRadius: 3 },
  // Hollow, so it isn't only the colour that tells an event from a task.
  event: { borderWidth: 1.5 },
  now: { position: 'absolute', top: 0, bottom: 0, width: 2 },
  frame: { position: 'absolute', top: 1, bottom: 1, borderWidth: 2, borderRadius: 9 },
});
