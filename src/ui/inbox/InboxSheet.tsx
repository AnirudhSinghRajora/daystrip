import Plus from 'lucide-react-native/icons/plus';
import { useEffect, useState } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { guessIcon } from '../../domain/guessIcon';
import type { InboxTask } from '../../domain/inbox';
import { NO_DETAILS, TASK_COLORS } from '../../domain/task';
import type { NewTask } from '../../domain/taskList';
import { strings } from '../../strings';
import { getSettings } from '../settings/useSettings';
import { BottomSheet } from '../sheet/BottomSheet';
import { useSheetMotion } from '../sheet/useSheetMotion';
import { type Theme, type } from '../theme';
import { InboxRow } from './InboxRow';
import type { InboxDragControls } from './useInboxDrag';

const text = strings.inbox;

interface Props {
  open: boolean;
  items: readonly InboxTask[];
  /** The task being dragged to the day, if any. */
  carriedId: string | undefined;
  theme: Theme;
  bottomInset: number;
  controls: InboxDragControls;
  onAdd: (task: Omit<NewTask, 'start'>) => void;
  onPick: (item: InboxTask) => void;
  onDelete: (item: InboxTask) => void;
  onClose: () => void;
}

/** Tasks waiting for a time. Typing one and pressing enter adds it, ready for the next. */
export function InboxSheet(props: Props) {
  const { open, items, carriedId, theme, bottomInset, controls } = props;
  const { onAdd, onPick, onDelete, onClose } = props;
  const motion = useSheetMotion(open, false, bottomInset);
  const { height } = useWindowDimensions();
  const [title, setTitle] = useState('');
  const [typing, setTyping] = useState(false);
  const name = title.trim();

  useEffect(() => {
    if (!open) Keyboard.dismiss();
  }, [open]);

  // Android can close the keyboard and leave the field focused.
  useEffect(() => {
    const hidden = Keyboard.addListener('keyboardDidHide', () => setTyping(false));
    return () => hidden.remove();
  }, []);

  const submit = () => {
    if (!name) return;
    setTitle('');
    const { usualLength, usualReminder } = getSettings();
    onAdd({
      title: name,
      icon: guessIcon(name, strings.iconKeywords),
      color: TASK_COLORS[items.length % TASK_COLORS.length] ?? 'marigold',
      duration: usualLength,
      remind: usualReminder,
      ...NO_DETAILS,
    });
  };

  return (
    <BottomSheet open={open} motion={motion} theme={theme} onClose={onClose}>
      <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={1.4}
        style={[type.input, { color: theme.ink }]}
      >
        {text.title}
      </Text>
      <View style={[styles.field, { backgroundColor: theme.chip }]}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          onFocus={() => {
            setTyping(true);
            motion.expectKeyboard();
          }}
          onSubmitEditing={submit}
          submitBehavior="submit"
          returnKeyType="done"
          maxFontSizeMultiplier={1.4}
          placeholder={text.placeholder}
          placeholderTextColor={theme.muted}
          selectionColor={theme.now}
          cursorColor={theme.now}
          style={[type.block, styles.input, { color: theme.ink }]}
        />
        {name !== '' && (
          <Pressable
            onPress={submit}
            accessibilityRole="button"
            accessibilityLabel={text.add}
            style={styles.add}
          >
            <Plus size={22} color={theme.now} strokeWidth={2.8} />
          </Pressable>
        )}
      </View>
      {items.length > 0 && (
        // Less of the list while typing, so the field stays on small screens.
        <ScrollView
          style={{ maxHeight: height * (typing ? 0.22 : 0.42) }}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {items.map((item) => (
            <InboxRow
              key={item.id}
              item={item}
              carried={item.id === carriedId}
              theme={theme}
              controls={controls}
              onPick={onPick}
              onDelete={onDelete}
            />
          ))}
        </ScrollView>
      )}
      <Text maxFontSizeMultiplier={1.4} style={[type.body, { color: theme.muted }]}>
        {items.length > 0 ? text.hint : text.empty}
      </Text>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  field: { minHeight: 52, borderRadius: 15, flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, paddingHorizontal: 15, paddingVertical: 12 },
  add: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  list: { gap: 7 },
});
