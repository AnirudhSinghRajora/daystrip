import { useCallback, useEffect } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { longerDuration, nextTask } from '../../domain/focus';
import { toggleStep } from '../../domain/steps';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { settle, tick } from '../haptics';
import type { Theme } from '../theme';
import { Confetti } from '../timeline/Confetti';
import { useBursts } from '../timeline/useBursts';
import { useBackButton } from '../useBackButton';
import type { TimeFormat } from '../useTimeFormat';
import type { BarBox } from './FocusBar';
import { FocusFace, type Paint } from './FocusFace';
import { useCountdown } from './useCountdown';
import { useFocusChoices } from './useFocusChoices';

const GROW = { mass: 0.8, damping: 24, stiffness: 210, overshootClamping: true };
const SHRINK = { duration: 240, easing: Easing.inOut(Easing.cubic) };
/** How far down a slow swipe has to go to close it, in points. A flick can be shorter. */
const ENOUGH = 130;
const FLICK_SECONDS = 0.15;
/** Long enough to enjoy it. */
const CELEBRATE_MS = 1300;

interface Props {
  task: Task;
  tasks: readonly Task[];
  /** Minutes since midnight. */
  now: number;
  screen: { width: number; height: number };
  /** What it grows out of and shrinks back into. */
  from: BarBox;
  topInset: number;
  bottomInset: number;
  format: TimeFormat;
  theme: Theme;
  onExtend: (task: Task, duration: number) => void;
  onDone: (task: Task) => void;
  onSteps: (task: Task, steps: Task['steps']) => void;
  onClosed: () => void;
}

/**
 * One task and the time it has left. The coloured part is the task's block: as on the
 * timeline, its height is time, so it shrinks from the top until the task ends.
 */
export function FocusScreen(props: Props) {
  const { task, tasks, now, screen, from, topInset, bottomInset, format, theme } = props;
  const { onExtend, onDone, onSteps, onClosed } = props;
  const { shown, share } = useCountdown(task);
  const { bursts, burst, endBurst } = useBursts();

  /** 0 is the bar, 1 is the whole screen. */
  const grown = useSharedValue(0);
  useEffect(() => {
    grown.value = withSpring(1, GROW);
  }, [grown]);
  const close = useCallback(() => {
    grown.value = withTiming(0, SHRINK, (finished) => {
      'worklet';
      if (finished) scheduleOnRN(onClosed);
    });
  }, [grown, onClosed]);
  useBackButton(close);

  const pull = useSharedValue(0);
  const swipe = usePanGesture({
    activeOffsetY: 14,
    failOffsetX: [-24, 24],
    onUpdate: (event) => {
      'worklet';
      pull.value = event.translationY + event.velocityY * FLICK_SECONDS;
      grown.value = 1 - Math.max(event.translationY, 0) / (screen.height * 1.6);
    },
    onDeactivate: (event) => {
      'worklet';
      if (event.canceled || pull.value < ENOUGH) grown.value = withSpring(1, GROW);
      else scheduleOnRN(close);
    },
  });

  useEffect(() => {
    if (!task.done) return;
    const timer = setTimeout(close, CELEBRATE_MS);
    return () => clearTimeout(timer);
  }, [task.done, close]);
  const over = shown === 0;
  useFocusChoices(task, over);
  useEffect(() => {
    if (over) AccessibilityInfo.announceForAccessibility(strings.focus.over);
  }, [over]);

  const frame = useAnimatedStyle(() => {
    const t = grown.value;
    return {
      left: from.left * (1 - t),
      top: from.top * (1 - t),
      width: interpolate(t, [0, 1], [from.width, screen.width]),
      height: interpolate(t, [0, 1], [from.height, screen.height]),
      borderRadius: interpolate(t, [0, 0.9, 1], [from.borderRadius, 34, 0]),
      opacity: interpolate(t, [0, 0.06], [0, 1], 'clamp'),
    };
  });
  // Keeps the contents where they are on the screen while the frame around them grows.
  const contents = useAnimatedStyle(() => ({
    opacity: interpolate(grown.value, [0.2, 0.7], [0, 1], 'clamp'),
    transform: [
      { translateX: -from.left * (1 - grown.value) },
      { translateY: -from.top * (1 - grown.value) },
    ],
  }));
  const block = useAnimatedStyle(() => ({ height: share.value * (screen.height - topInset) }));

  const color = theme.blocks[task.color];
  const gone: Paint = {
    ink: theme.ink,
    main: color,
    onMain: theme.blockInk,
    side: theme.raised,
    behind: theme.background,
  };
  const inside: Paint = {
    ink: theme.blockInk,
    main: theme.blockInk,
    onMain: '#FFFFFF',
    side: 'rgba(16, 32, 26, 0.13)',
    behind: color,
  };
  const longer = longerDuration(task, now);
  const face = (paint: Paint) => (
    <FocusFace
      task={task}
      next={nextTask(tasks, task, now)}
      shown={shown}
      canExtend={longer > task.duration}
      paint={paint}
      format={format}
      top={topInset}
      bottom={bottomInset}
      onClose={close}
      onExtend={() => {
        settle();
        onExtend(task, longer);
      }}
      onDone={() => {
        burst(screen.width * 0.72, screen.height - bottomInset - 60);
        onDone(task);
      }}
      onToggleStep={(index) => {
        tick();
        onSteps(task, toggleStep(task.steps, index));
      }}
    />
  );

  return (
    <GestureDetector gesture={swipe}>
      <Animated.View
        accessibilityViewIsModal
        style={[styles.frame, { backgroundColor: color }, frame]}
      >
        <Animated.View
          style={[styles.contents, screen, { backgroundColor: theme.background }, contents]}
        >
          {face(gone)}
          <Animated.View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[styles.block, { backgroundColor: color }, block]}
          >
            <View style={[styles.anchored, { height: screen.height }]}>{face(inside)}</View>
          </Animated.View>
          {bursts.map(({ id, x, y }) => (
            <Confetti key={id} id={id} x={x} y={y} theme={theme} onEnd={endBurst} />
          ))}
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  frame: { position: 'absolute', overflow: 'hidden' },
  contents: { position: 'absolute', left: 0, top: 0 },
  block: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
  },
  anchored: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
