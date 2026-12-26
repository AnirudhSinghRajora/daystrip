import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { strings } from '../../strings';
import { type Theme, type } from '../theme';

const STEP = 15;

interface Props {
  time: string;
  theme: Theme;
  onStep: (minutes: number) => void;
}

export function StartStepper({ time, theme, onStep }: Props) {
  return (
    <View style={[styles.stepper, { backgroundColor: theme.chip }]}>
      <Pressable
        onPress={() => onStep(-STEP)}
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel={strings.earlier}
      >
        <Minus size={18} color={theme.ink} strokeWidth={2.6} />
      </Pressable>
      <Text
        accessibilityLiveRegion="polite"
        maxFontSizeMultiplier={1.4}
        style={[type.block, styles.time, { color: theme.ink }]}
      >
        {time}
      </Text>
      <Pressable
        onPress={() => onStep(STEP)}
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel={strings.later}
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
