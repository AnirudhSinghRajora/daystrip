import type { ComponentRef, RefObject } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import type { TaskColor, TaskIcon } from '../../domain/task';
import { strings } from '../../strings';
import { taskIcons } from '../taskIcons';
import { blockColors, blockInk, type Theme, type } from '../theme';

interface Props {
  input: RefObject<ComponentRef<typeof TextInput> | null>;
  title: string;
  icon: TaskIcon;
  color: TaskColor;
  theme: Theme;
  onChange: (title: string) => void;
  onFocus: () => void;
  onSubmit: () => void;
}

/** The task's name, beside the icon and colour it will have. */
export function TitleRow(props: Props) {
  const { input, title, icon, color, theme, onChange, onFocus, onSubmit } = props;
  const Icon = taskIcons[icon];
  return (
    <View style={styles.row}>
      <View style={[styles.badge, { backgroundColor: blockColors[color] }]}>
        <Animated.View key={icon} entering={ZoomIn.springify().damping(13).stiffness(280)}>
          <Icon size={24} color={blockInk} strokeWidth={2.2} />
        </Animated.View>
      </View>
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
  input: { flex: 1, paddingVertical: 8 },
});
