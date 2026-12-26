import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import Minus from 'lucide-react-native/icons/minus';
import Pencil from 'lucide-react-native/icons/pencil';
import Plus from 'lucide-react-native/icons/plus';
import Trash from 'lucide-react-native/icons/trash-2';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import type { Nudge } from '../../domain/adjust';
import type { TaskColor } from '../../domain/task';
import { strings } from '../../strings';
import { blockColors, blockInk, ONE_ROW_TEXT, type Theme, type } from '../theme';

const NUDGES: Array<[Nudge, typeof Plus]> = [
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
  onEdit: () => void;
  onDelete: () => void;
}

/** What can be done with the selected task, including everything dragging does. */
export function AdjustBar({ color, bottom, theme, onNudge, onEdit, onDelete }: Props) {
  const wrap = useWindowDimensions().fontScale > ONE_ROW_TEXT;
  const button = (Icon: typeof Plus, label: string, onPress: () => void, spoken?: string) => {
    // Nudges take the task's colour. Edit and delete are a different kind of action.
    const chip = spoken
      ? { backgroundColor: blockColors[color] }
      : { backgroundColor: `${theme.ink}1F` };
    return (
      <Pressable
        key={label}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={spoken ?? label}
        style={({ pressed }) => [
          styles.button,
          { flexBasis: wrap ? '33%' : 0, opacity: pressed ? 0.5 : 1 },
        ]}
      >
        <View style={[styles.icon, chip]}>
          <Icon size={18} color={spoken ? blockInk : theme.ink} strokeWidth={2.6} />
        </View>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
          style={[type.small, { color: theme.ink }]}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <Animated.View
      entering={FadeInDown.springify().damping(18).stiffness(240)}
      exiting={FadeOutDown.duration(130)}
      style={[styles.bar, { bottom, backgroundColor: theme.raised }]}
    >
      {button(Pencil, strings.edit, onEdit)}
      {NUDGES.map(([direction, Icon]) =>
        button(
          Icon,
          strings.nudgeShort[direction],
          () => onNudge(direction),
          strings.nudge[direction],
        ),
      )}
      {button(Trash, strings.delete, onDelete)}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 14,
    right: 14,
    paddingHorizontal: 4,
    borderRadius: 21,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    boxShadow: '0 8px 20px rgba(6, 20, 14, 0.28)',
  },
  button: { flexGrow: 1, minHeight: 72, alignItems: 'center', justifyContent: 'center', gap: 4 },
  icon: {
    width: 40,
    height: 30,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
