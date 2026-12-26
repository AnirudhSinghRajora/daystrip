import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ONE_ROW_TEXT, type Theme, type } from '../theme';

interface Props<T> {
  options: readonly T[];
  selected: T;
  label: (option: T) => string;
  theme: Theme;
  onSelect: (option: T) => void;
}

export function OptionRow<T extends number | string>(props: Props<T>) {
  const { options, selected, label, theme, onSelect } = props;
  const { fontScale } = useWindowDimensions();
  // Two even rows when one is too tight, so no option is left stretched on its own.
  const oneRow = options.length <= 6 && fontScale <= ONE_ROW_TEXT;
  const minWidth = oneRow ? 48 : (`${100 / Math.ceil(options.length / 2) - 3}%` as const);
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
            style={[styles.option, { minWidth, backgroundColor: on ? theme.ink : theme.chip }]}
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
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  option: {
    flexGrow: 1,
    height: 46,
    paddingHorizontal: 6,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
