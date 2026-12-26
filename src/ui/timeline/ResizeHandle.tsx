import { StyleSheet, View } from 'react-native';
import { GestureDetector, type usePanGesture } from 'react-native-gesture-handler';
import Animated, { FadeOut, ZoomIn } from 'react-native-reanimated';
import type { Theme } from '../theme';

const TOUCH_HEIGHT = 32;

interface Props {
  gesture: ReturnType<typeof usePanGesture>;
  at: 'top' | 'bottom';
  /** Short blocks push the touch area outwards, so their middle can still be held. */
  outside: boolean;
  theme: Theme;
}

/** A grip on a selected block's edge. Buttons do the same job for screen readers. */
export function ResizeHandle({ gesture, at, outside, theme }: Props) {
  const reach = outside ? TOUCH_HEIGHT - 8 : TOUCH_HEIGHT / 2;
  return (
    <GestureDetector gesture={gesture}>
      <View
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={[
          styles.touch,
          { [at]: -reach, justifyContent: 'flex-start' },
          at === 'top' ? { paddingTop: reach - 4 } : { paddingTop: TOUCH_HEIGHT - reach - 4 },
        ]}
      >
        <Animated.View
          entering={ZoomIn.springify().damping(14).stiffness(260)}
          exiting={FadeOut.duration(90)}
          style={[styles.grip, { backgroundColor: theme.ink, borderColor: theme.ribbon }]}
        />
      </View>
    </GestureDetector>
  );
}

/** Just the look of the grip, for the lifted copy of a block. */
export function GripMark({ at, theme }: Pick<Props, 'at' | 'theme'>) {
  const colors = { backgroundColor: theme.ink, borderColor: theme.ribbon };
  return (
    <View style={[styles.grip, styles.mark, at === 'top' ? { top: -4 } : { bottom: -5 }, colors]} />
  );
}

const styles = StyleSheet.create({
  touch: {
    position: 'absolute',
    alignSelf: 'center',
    width: 96,
    height: TOUCH_HEIGHT,
    alignItems: 'center',
  },
  grip: { width: 38, height: 9, borderRadius: 5, borderWidth: 2 },
  mark: { position: 'absolute', alignSelf: 'center' },
});
