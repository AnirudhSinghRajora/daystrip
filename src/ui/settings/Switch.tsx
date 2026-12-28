import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { SPRING, type Theme } from '../theme';

const TRAVEL = 20;

/** Only the picture. The row around it is what gets tapped and read out. */
export function Switch({ on, theme }: { on: boolean; theme: Theme }) {
  const moved = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    moved.value = withSpring(on ? 1 : 0, SPRING);
  }, [on, moved]);
  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: moved.value * TRAVEL }, { scale: 0.78 + moved.value * 0.22 }],
  }));
  return (
    <View
      style={[
        styles.track,
        on
          ? { backgroundColor: theme.now, borderColor: theme.now }
          : { backgroundColor: theme.chip, borderColor: theme.muted },
      ]}
    >
      <Animated.View
        style={[styles.knob, { backgroundColor: on ? theme.onNow : theme.muted }, knob]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: 50, height: 30, borderRadius: 15, borderWidth: 2, justifyContent: 'center' },
  knob: { width: 20, height: 20, borderRadius: 10, marginLeft: 3 },
});
