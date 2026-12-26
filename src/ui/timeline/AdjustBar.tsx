import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import type { Nudge } from '../../domain/adjust';
import type { TaskColor } from '../../domain/task';
import { strings } from '../../strings';
import { blockColors, blockInk, type Theme, type } from '../theme';

const BUTTONS: Array<[Nudge, typeof Plus]> = [
  ['earlier', ArrowUp],
  ['later', ArrowDown],
  ['shorter', Minus],
  ['longer', Plus],
];

interface Props {
  /** The selected task's colour, which ties the buttons to it. */
  color: TaskColor;
  bottom: number;
  theme: Theme;
  onNudge: (direction: Nudge) => void;
}

/** Does everything dragging does, for anyone who can't or would rather not drag. */
export function AdjustBar({ color, bottom, theme, onNudge }: Props) {
  return (
    <Animated.View
      entering={FadeInDown.springify().damping(18).stiffness(240)}
      exiting={FadeOutDown.duration(130)}
      style={[styles.bar, { bottom, backgroundColor: theme.raised }]}
    >
      {BUTTONS.map(([direction, Icon]) => (
        <Pressable
          key={direction}
          onPress={() => onNudge(direction)}
          accessibilityRole="button"
          accessibilityLabel={strings.nudge[direction]}
          style={({ pressed }) => [styles.button, { opacity: pressed ? 0.5 : 1 }]}
        >
          <View style={[styles.icon, { backgroundColor: blockColors[color] }]}>
            <Icon size={18} color={blockInk} strokeWidth={2.6} />
          </View>
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
            style={[type.small, { color: theme.ink }]}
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
    minHeight: 72,
    borderRadius: 21,
    flexDirection: 'row',
    alignItems: 'center',
    boxShadow: '0 8px 20px rgba(6, 20, 14, 0.28)',
  },
  button: { flex: 1, minHeight: 72, alignItems: 'center', justifyContent: 'center', gap: 4 },
  icon: {
    width: 40,
    height: 30,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
