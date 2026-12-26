import { Pressable, StyleSheet, Text } from 'react-native';
import { type Theme, type } from '../theme';

interface Props {
  label: string;
  theme: Theme;
  /** The one most people want. */
  primary?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

export function SheetButton({ label, theme, primary = false, disabled = false, onPress }: Props) {
  const filled = primary && !disabled;
  const color = filled ? theme.onNow : disabled ? theme.muted : theme.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: filled ? theme.now : theme.chip, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <Text style={[type.block, styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexGrow: 1,
    minHeight: 54,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { textAlign: 'center' },
});
