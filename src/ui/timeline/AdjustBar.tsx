import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import type { Nudge } from '../../domain/adjust';
import { strings } from '../../strings';
import { type Theme, type } from '../theme';

const BUTTONS: Array<[Nudge, typeof Plus]> = [
  ['earlier', ArrowUp],
  ['later', ArrowDown],
  ['shorter', Minus],
  ['longer', Plus],
];

interface Props {
  bottom: number;
  theme: Theme;
  onNudge: (direction: Nudge) => void;
}

/** Does everything dragging does, for anyone who can't or would rather not drag. */
export function AdjustBar({ bottom, theme, onNudge }: Props) {
  return (
    <Animated.View
      entering={FadeInDown.springify().damping(18).stiffness(240)}
      exiting={FadeOutDown.duration(130)}
      style={[styles.bar, { bottom, backgroundColor: theme.ink }]}
    >
      {BUTTONS.map(([direction, Icon]) => (
        <Pressable
          key={direction}
          onPress={() => onNudge(direction)}
          accessibilityRole="button"
          accessibilityLabel={strings.nudge[direction]}
          style={({ pressed }) => [styles.button, { opacity: pressed ? 0.5 : 1 }]}
        >
          <Icon size={20} color={theme.ribbon} strokeWidth={2.4} />
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
            style={[type.small, { color: theme.ribbon }]}
          >
            {strings.nudgeShort[direction]}
          </Text>
        </Pressable>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 14,
    right: 14,
    minHeight: 62,
    borderRadius: 21,
    flexDirection: 'row',
    alignItems: 'center',
    boxShadow: '0 8px 20px rgba(6, 20, 14, 0.28)',
  },
  button: { flex: 1, minHeight: 62, alignItems: 'center', justifyContent: 'center', gap: 3 },
});
