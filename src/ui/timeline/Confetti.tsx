import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { TASK_COLORS, type TaskColor } from '../../domain/task';
import type { Theme } from '../theme';

const PIECES = 18;
const SECONDS = 1.25;
const GRAVITY = 560;
/** Air resistance. Pieces burst out fast, then flutter. */
const DRAG = 3.4;

interface Piece {
  key: number;
  velocityX: number;
  velocityY: number;
  spin: number;
  flutter: number;
  color: TaskColor;
  width: number;
  height: number;
}

const between = (min: number, max: number) => min + Math.random() * (max - min);

/** Mostly up and to the left, because the ring sits near the right edge. */
function makePiece(_: unknown, key: number): Piece {
  const angle = (between(150, 330) * Math.PI) / 180;
  const speed = between(260, 760);
  return {
    key,
    velocityX: Math.cos(angle) * speed,
    velocityY: Math.sin(angle) * speed - 120,
    spin: between(-540, 540),
    flutter: between(5, 13),
    color: TASK_COLORS[key % TASK_COLORS.length] ?? 'marigold',
    // Little timeline blocks: the same width, in different lengths.
    width: 7,
    height: between(7, 17),
  };
}

interface BitProps {
  piece: Piece;
  progress: SharedValue<number>;
  theme: Theme;
}

function Bit({ piece, progress, theme }: BitProps) {
  const style = useAnimatedStyle(() => {
    const t = progress.value * SECONDS;
    const travelled = (1 - Math.exp(-DRAG * t)) / DRAG;
    return {
      opacity: interpolate(progress.value, [0, 0.65, 1], [1, 1, 0]),
      transform: [
        { translateX: piece.velocityX * travelled },
        { translateY: piece.velocityY * travelled + (GRAVITY * t * t) / 2 },
        { rotate: `${piece.spin * t}deg` },
        { scaleX: Math.cos(piece.flutter * t) },
      ],
    };
  });
  const { width, height, color } = piece;
  const backgroundColor = theme.blocks[color];
  return <Animated.View style={[styles.piece, { width, height, backgroundColor }, style]} />;
}

interface Props {
  id: number;
  /** Where it bursts from, on the timeline. */
  x: number;
  y: number;
  theme: Theme;
  onEnd: (id: number) => void;
}

/** One burst, for one completed task. */
export function Confetti({ id, x, y, theme, onEnd }: Props) {
  const [pieces] = useState(() => Array.from({ length: PIECES }, makePiece));
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(
      1,
      { duration: SECONDS * 1000, easing: Easing.linear },
      (finished) => {
        'worklet';
        if (finished) scheduleOnRN(onEnd, id);
      },
    );
  }, [id, onEnd, progress]);

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.origin, { left: x, top: y }]}
    >
      {pieces.map((piece) => (
        <Bit key={piece.key} piece={piece} progress={progress} theme={theme} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  origin: { position: 'absolute', width: 0, height: 0, overflow: 'visible' },
  piece: { position: 'absolute', borderRadius: 2 },
});
