import InboxIcon from 'lucide-react-native/icons/inbox';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { strings } from '../../strings';
import { ADD_BUTTON_SIZE } from '../sheet/AddButton';
import { space, type Theme, type } from '../theme';

interface Props {
  /** How many tasks are waiting. */
  count: number;
  bottom: number;
  theme: Theme;
  onPress: () => void;
}

/** Beside the add button. */
export function InboxButton({ count, bottom, theme, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={strings.inbox.open(count)}
      style={({ pressed }) => [
        styles.button,
        { bottom, backgroundColor: theme.raised, transform: [{ scale: pressed ? 0.93 : 1 }] },
      ]}
    >
      <InboxIcon size={25} color={theme.ink} strokeWidth={2.4} />
      {count > 0 && (
        <View style={[styles.count, { backgroundColor: theme.ink }]}>
          <Text maxFontSizeMultiplier={1.2} style={[type.label, { color: theme.ribbon }]}>
            {count > 99 ? '99+' : count}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 14 + ADD_BUTTON_SIZE + space.s,
    width: ADD_BUTTON_SIZE,
    height: ADD_BUTTON_SIZE,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 20px rgba(6, 20, 14, 0.28)',
  },
  count: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 5,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
