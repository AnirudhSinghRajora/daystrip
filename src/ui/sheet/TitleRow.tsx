import Pencil from 'lucide-react-native/icons/pencil';
import type { ComponentRef, RefObject } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { iconName } from '../../domain/findIcons';
import type { TaskIcon as Name } from '../../domain/icons';
import type { TaskColor } from '../../domain/task';
import { strings } from '../../strings';
import { TaskIcon } from '../icons/TaskIcon';
import { type Theme, type } from '../theme';

interface Props {
  input: RefObject<ComponentRef<typeof TextInput> | null>;
  title: string;
  icon: Name;
  color: TaskColor;
  theme: Theme;
  onChange: (title: string) => void;
  /** The icon was tapped, to choose another. */
  onIcon: () => void;
  onFocus: () => void;
  onSubmit: () => void;
}

/** The task's name, beside the icon and colour it will have. */
export function TitleRow(props: Props) {
  const { input, title, icon, color, theme, onChange, onIcon, onFocus, onSubmit } = props;
  const text = strings.icons;
  return (
    <View style={styles.row}>
      <Pressable
        onPress={onIcon}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={text.choose(iconName(text.words[icon]))}
        accessibilityHint={text.chooseHint}
        style={[styles.badge, { backgroundColor: theme.blocks[color] }]}
      >
        <Animated.View key={icon} entering={ZoomIn.springify().damping(13).stiffness(280)}>
          <TaskIcon icon={icon} size={24} color={theme.blockInk} />
        </Animated.View>
        <View style={[styles.mark, { backgroundColor: theme.ink, borderColor: theme.ribbon }]}>
          <Pencil size={10} color={theme.ribbon} strokeWidth={3} />
        </View>
      </Pressable>
      <TextInput
        ref={input}
        value={title}
        onChangeText={onChange}
        onFocus={onFocus}
        onSubmitEditing={onSubmit}
        submitBehavior="submit"
        returnKeyType="done"
        maxFontSizeMultiplier={1.4}
        placeholder={strings.titlePlaceholder}
        placeholderTextColor={theme.muted}
        selectionColor={theme.now}
        cursorColor={theme.now}
        style={[type.input, styles.input, { color: theme.ink }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /** Says that the icon can be changed. */
  mark: {
    position: 'absolute',
    right: -6,
    bottom: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: { flex: 1, paddingVertical: 8 },
});
