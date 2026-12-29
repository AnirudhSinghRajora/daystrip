import Search from 'lucide-react-native/icons/search';
import X from 'lucide-react-native/icons/x';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { strings } from '../../strings';
import { type Theme, type } from '../theme';

const text = strings.icons;

interface Props {
  value: string;
  theme: Theme;
  onChange: (value: string) => void;
  onFocus: () => void;
}

export function SearchField({ value, theme, onChange, onFocus }: Props) {
  return (
    <View style={[styles.field, { backgroundColor: theme.chip }]}>
      <Search size={18} color={theme.muted} strokeWidth={2.4} />
      <TextInput
        value={value}
        onChangeText={onChange}
        onFocus={onFocus}
        autoCorrect={false}
        returnKeyType="search"
        maxFontSizeMultiplier={1.4}
        accessibilityLabel={text.search}
        placeholder={text.search}
        placeholderTextColor={theme.muted}
        selectionColor={theme.now}
        cursorColor={theme.now}
        style={[type.body, styles.input, { color: theme.ink }]}
      />
      {value !== '' && (
        <Pressable
          onPress={() => onChange('')}
          accessibilityRole="button"
          accessibilityLabel={text.clear}
          style={styles.clear}
        >
          <X size={18} color={theme.ink} strokeWidth={2.6} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    paddingLeft: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  input: { flex: 1, paddingVertical: 8 },
  clear: { width: 46, height: 48, alignItems: 'center', justifyContent: 'center' },
});
