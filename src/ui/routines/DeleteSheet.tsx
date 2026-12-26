import { useState } from 'react';
import { Text } from 'react-native';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { BottomSheet } from '../sheet/BottomSheet';
import { SheetButton } from '../sheet/SheetButton';
import { useSheetMotion } from '../sheet/useSheetMotion';
import { type Theme, type } from '../theme';

interface Props {
  /** The repeating task to delete, or null while closed. */
  task: Task | null;
  theme: Theme;
  bottomInset: number;
  onDelete: (task: Task, following: boolean) => void;
  onClose: () => void;
}

/** Asks how much of a repeating task to delete. */
export function DeleteSheet({ task, theme, bottomInset, onDelete, onClose }: Props) {
  const motion = useSheetMotion(task !== null, false, bottomInset);
  // Keeps showing the last task while the sheet slides away.
  const [last, setLast] = useState(task);
  if (task && task !== last) setLast(task);
  const choose = (following: boolean) => task && onDelete(task, following);
  return (
    <BottomSheet open={task !== null} motion={motion} theme={theme} onClose={onClose}>
      <Text
        accessibilityRole="header"
        numberOfLines={2}
        maxFontSizeMultiplier={1.4}
        style={[type.input, { color: theme.ink }]}
      >
        {strings.repeat.deleteTitle(last?.title ?? '')}
      </Text>
      <SheetButton label={strings.repeat.onlyThis} theme={theme} onPress={() => choose(false)} />
      <SheetButton label={strings.repeat.following} theme={theme} onPress={() => choose(true)} />
    </BottomSheet>
  );
}
