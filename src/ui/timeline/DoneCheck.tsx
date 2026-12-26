import { StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const CHECK_LENGTH = 17;

interface Props {
  /** Runs from 0 to 1 as the task is completed. */
  progress: SharedValue<number>;
  size: number;
  ink: string;
  /** Colour of the tick itself. */
  tint: string;
}

/** A ring that fills, pops and draws its tick. */
export function DoneCheck({ progress, size, ink, tint }: Props) {
  const fill = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.35], [0, 1], 'clamp'),
    transform: [{ scale: interpolate(progress.value, [0, 0.4, 0.7, 1], [0.4, 1.2, 0.94, 1]) }],
  }));
  const burst = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.15, 0.9], [0, 0.55, 0], 'clamp'),
    transform: [{ scale: interpolate(progress.value, [0, 1], [0.6, 2.1]) }],
  }));
  const stroke = useAnimatedProps(() => ({
    strokeDashoffset: interpolate(progress.value, [0.25, 0.8], [CHECK_LENGTH, 0], 'clamp'),
  }));
  const circle = [StyleSheet.absoluteFill, { borderRadius: size / 2 }];

  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={[circle, styles.ring, { borderColor: ink }, burst]} />
      <View style={[circle, styles.ring, styles.rest, { borderColor: ink }]} />
      <Animated.View style={[circle, { backgroundColor: ink }, fill]}>
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <AnimatedPath
            d="M6.5 12.5 L10.5 16.5 L17.5 8.5"
            stroke={tint}
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={[CHECK_LENGTH, CHECK_LENGTH]}
            animatedProps={stroke}
            fill="none"
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { borderWidth: 2 },
  rest: { opacity: 0.6 },
});
