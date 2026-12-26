import Check from 'lucide-react-native/icons/check';
import { Pressable, StyleSheet, View } from 'react-native';
import { TASK_COLORS, type TaskColor } from '../../domain/task';
import { strings } from '../../strings';
import { blockColors, blockInk } from '../theme';

interface Props {
  selected: TaskColor;
  onSelect: (color: TaskColor) => void;
}

export function ColorPicker({ selected, onSelect }: Props) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {TASK_COLORS.map((color) => (
        <Pressable
          key={color}
          onPress={() => onSelect(color)}
          hitSlop={{ top: 7, bottom: 7 }}
          style={[styles.swatch, { backgroundColor: blockColors[color] }]}
          accessibilityRole="radio"
          accessibilityLabel={strings.colors[color]}
          accessibilityState={{ checked: color === selected }}
        >
          {color === selected && <Check size={17} color={blockInk} strokeWidth={3} />}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 5 },
  swatch: {
    width: 28,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
