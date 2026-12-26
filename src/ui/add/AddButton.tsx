import Plus from 'lucide-react-native/icons/plus';
import { Pressable, StyleSheet } from 'react-native';
import { strings } from '../../strings';
import type { Theme } from '../theme';

export const ADD_BUTTON_SIZE = 62;

interface Props {
  bottom: number;
  theme: Theme;
  onPress: () => void;
}

export function AddButton({ bottom, theme, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={strings.addTask}
      style={({ pressed }) => [
        styles.button,
        { bottom, backgroundColor: theme.now, transform: [{ scale: pressed ? 0.93 : 1 }] },
      ]}
    >
      <Plus size={28} color={theme.onNow} strokeWidth={2.6} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 14,
    width: ADD_BUTTON_SIZE,
    height: ADD_BUTTON_SIZE,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 20px rgba(6, 20, 14, 0.28)',
  },
});
