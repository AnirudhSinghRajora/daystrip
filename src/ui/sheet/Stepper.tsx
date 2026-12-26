import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { type Theme, type } from '../theme';

interface Props {
  value: string;
  /** What the two buttons do, for screen readers. */
  back: string;
  forward: string;
  theme: Theme;
  onStep: (direction: -1 | 1) => void;
}

/** A value with a button on each side to change it. */
export function Stepper({ value, back, forward, theme, onStep }: Props) {
  return (
    <View style={[styles.stepper, { backgroundColor: theme.chip }]}>
      <Pressable
        onPress={() => onStep(-1)}
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel={back}
      >
        <Minus size={18} color={theme.ink} strokeWidth={2.6} />
      </Pressable>
      <Text
        accessibilityLiveRegion="polite"
        maxFontSizeMultiplier={1.4}
        style={[type.block, styles.time, { color: theme.ink }]}
      >
        {value}
      </Text>
      <Pressable
        onPress={() => onStep(1)}
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel={forward}
      >
        <Plus size={18} color={theme.ink} strokeWidth={2.6} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  stepper: { flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 14 },
  button: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  time: { minWidth: 70, textAlign: 'center', fontVariant: ['tabular-nums'] },
});
