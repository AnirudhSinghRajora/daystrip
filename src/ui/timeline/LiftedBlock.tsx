import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import type { Grip } from '../../domain/adjust';
import type { Lane } from '../../domain/layout';
import type { Task } from '../../domain/task';
import { SPRING, type Theme } from '../theme';
import type { TimeFormat } from '../useTimeFormat';
import { BlockFace } from './BlockFace';
import { blockBox } from './blockGeometry';
import { GripMark } from './ResizeHandle';
import { RulerTimes } from './RulerTimes';
import type { Metrics } from './useMetrics';

/** A lifted copy that takes over from the block in the timeline. */
export interface Lifted {
  /** The edge under the finger, from the top of the visible timeline. */
  y: SharedValue<number>;
  height: SharedValue<number>;
  /** 1 once the copy is on screen, which is when the original hides. */
  shown: SharedValue<number>;
}

interface Props {
  /** The task, with the times it would land on. */
  task: Task;
  lane: Lane;
  grip: Grip;
  lifted: Lifted;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
}

/**
 * The task being moved or resized. It floats above the scrolling area and follows
 * only the finger. Inside that area, every scroll would have to be cancelled out in
 * the very same frame, and any slip makes it shake.
 *
 * It hangs from the edge under the finger, because a new height can reach the screen
 * a frame after a new position. That way only the far edge is ever late.
 */
export function LiftedBlock({ task, lane, grip, lifted, metrics, format, theme }: Props) {
  const box = blockBox(lane, metrics);
  const left = useSharedValue(box.left);
  const width = useSharedValue(box.width);

  useEffect(() => {
    left.value = withSpring(box.left, SPRING);
    width.value = withSpring(box.width, SPRING);
  }, [box.left, box.width, left, width]);

  useEffect(() => {
    // Two frames on, the copy has been drawn and the original can go.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        lifted.shown.value = 1;
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      lifted.shown.value = 0;
    };
  }, [lifted]);

  const edge = useAnimatedStyle(() => ({
    opacity: lifted.shown.value,
    transform: [{ translateY: lifted.y.value }],
  }));
  const tall = useAnimatedStyle(() => ({ height: lifted.height.value }));
  const place = useAnimatedStyle(() => ({
    width: width.value,
    transform: [{ translateX: left.value }, { scale: 1.02 }],
  }));

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.window}
    >
      <Animated.View style={[styles.edge, edge]}>
        <Animated.View style={[styles.row, grip === 'end' ? { bottom: 0 } : { top: 0 }, tall]}>
          <RulerTimes
            color={task.color}
            times={task}
            metrics={metrics}
            format={format}
            theme={theme}
          />
          <Animated.View style={[styles.block, place]}>
            <BlockFace
              task={task}
              times={task}
              width={box.width}
              elapsed={0}
              outlined
              metrics={metrics}
              format={format}
              theme={theme}
            />
            {grip !== 'whole' && (
              <>
                <GripMark at="top" theme={theme} />
                <GripMark at="bottom" theme={theme} />
              </>
            )}
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  window: { position: 'absolute', inset: 0, overflow: 'hidden' },
  edge: { position: 'absolute', left: 0, right: 0, top: 0, height: 0 },
  row: { position: 'absolute', left: 0, right: 0 },
  block: { position: 'absolute', left: 0, top: 0, bottom: 0 },
});
