import { StyleSheet } from 'react-native';
import Animated, { FadeOut, LinearTransition, useAnimatedStyle } from 'react-native-reanimated';
import type { Task } from '../../domain/task';
import { SPRING, type Theme } from '../theme';
import type { TimeFormat } from '../useTimeFormat';
import type { Lifted } from './LiftedBlock';
import { RulerTimes } from './RulerTimes';
import type { Metrics } from './useMetrics';

/** Moves like the block does when it is nudged. */
const FOLLOW = LinearTransition.springify()
  .mass(SPRING.mass)
  .damping(SPRING.damping)
  .stiffness(SPRING.stiffness);

interface Props {
  task: Task;
  lifted: Lifted;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
}

/** When the selected task starts and ends, for blocks too small or far from the ruler to tell. */
export function SelectedTimes({ task, lifted, metrics, format, theme }: Props) {
  const place = {
    top: task.start * metrics.perMinute,
    height: task.duration * metrics.perMinute,
  };
  // A dragged task brings its own times, so these wait underneath until it lands.
  const hidden = useAnimatedStyle(() => ({ opacity: 1 - lifted.shown.value }));
  return (
    <Animated.View
      pointerEvents="none"
      exiting={FadeOut.duration(100)}
      layout={FOLLOW}
      style={[styles.row, place]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, hidden]}>
        <RulerTimes
          color={task.color}
          times={task}
          metrics={metrics}
          format={format}
          theme={theme}
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ row: { position: 'absolute', left: 0, right: 0 } });
