import { Pressable, StyleSheet, Text, View } from 'react-native';
import { type Theme, type } from '../theme';

interface Props<T> {
  options: readonly T[];
  selected: T;
  label: (option: T) => string;
  theme: Theme;
  onSelect: (option: T) => void;
}

export function OptionRow<T extends number | string>(props: Props<T>) {
  const { options, selected, label, theme, onSelect } = props;
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {options.map((option) => {
        const on = option === selected;
        return (
          <Pressable
            key={option}
            onPress={() => onSelect(option)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            style={[styles.option, { backgroundColor: on ? theme.ink : theme.chip }]}
          >
            <Text
              maxFontSizeMultiplier={1.4}
              style={[type.body, { color: on ? theme.ribbon : theme.ink }]}
            >
              {label(option)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // Wraps to a second line when large text needs the room.
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  option: {
    flexGrow: 1,
    minWidth: 48,
    height: 46,
    paddingHorizontal: 6,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
