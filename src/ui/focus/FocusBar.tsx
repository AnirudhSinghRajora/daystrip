import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { ADD_BUTTON_SIZE } from '../sheet/AddButton';
import { taskIcons } from '../taskIcons';
import { space, type Theme, type } from '../theme';
import { formatDuration } from '../useTimeFormat';

const MARGIN = 14;

/** Where the bar sits: left of the inbox and add buttons. The full view grows out of it. */
export const barBox = (screen: { width: number; height: number }, bottom: number) => ({
  left: MARGIN,
  top: screen.height - bottom - ADD_BUTTON_SIZE,
  width: screen.width - 2 * MARGIN - 2 * (ADD_BUTTON_SIZE + space.s),
  height: ADD_BUTTON_SIZE,
  borderRadius: 21,
});
export type BarBox = ReturnType<typeof barBox>;

interface Props {
  task: Task;
  minutesLeft: number;
  box: BarBox;
  theme: Theme;
  onPress: () => void;
}

/** What is happening now, always one tap from its full view. */
export function FocusBar({ task, minutesLeft, box, theme, onPress }: Props) {
  const Icon = taskIcons[task.icon];
  const left = strings.focus.left(formatDuration(minutesLeft));
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={strings.focus.open(task.title, left)}
      style={({ pressed }) => [
        styles.bar,
        box,
        { backgroundColor: theme.blocks[task.color], transform: [{ scale: pressed ? 0.97 : 1 }] },
      ]}
    >
      <Icon size={22} color={theme.blockInk} strokeWidth={2.2} />
      <View style={styles.text}>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          style={[type.block, { color: theme.blockInk }]}
        >
          {task.title}
        </Text>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          style={[type.small, styles.left, { color: theme.blockInk }]}
        >
          {left}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    boxShadow: '0 8px 20px rgba(6, 20, 14, 0.28)',
  },
  text: { flex: 1 },
  left: { opacity: 0.8 },
});
