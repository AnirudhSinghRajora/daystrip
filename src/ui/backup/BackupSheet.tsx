import { StyleSheet, Text, View } from 'react-native';
import type { TaskStore } from '../../data';
import type { Everything } from '../../domain/everything';
import { strings } from '../../strings';
import { dateLong } from '../dates';
import { BottomSheet } from '../sheet/BottomSheet';
import { SheetButton } from '../sheet/SheetButton';
import { useSheetMotion } from '../sheet/useSheetMotion';
import { type Theme, type } from '../theme';
import type { Commit } from '../useTasks';
import { contentsOf, useBackup } from './useBackup';

const text = strings.backup;

interface Props {
  open: boolean;
  store: TaskStore;
  theme: Theme;
  bottomInset: number;
  commit: Commit;
  onRestored: (everything: Everything) => void;
  onClose: () => void;
}

/** Saves everything to a file, or puts a saved file back after showing what is in it. */
export function BackupSheet({ open, store, theme, bottomInset, commit, ...props }: Props) {
  const motion = useSheetMotion(open, false, bottomInset);
  const { message, found, save, choose, restore, cancel } = useBackup({
    open,
    store,
    commit,
    onRestored: props.onRestored,
  });
  const current = found ? contentsOf(store.everything()) : '';
  const say = (words: string, color = theme.muted) => (
    <Text
      accessibilityLiveRegion="polite"
      maxFontSizeMultiplier={1.4}
      style={[type.body, { color }]}
    >
      {words}
    </Text>
  );
  return (
    <BottomSheet open={open} motion={motion} theme={theme} onClose={props.onClose}>
      <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={1.4}
        style={[type.input, { color: theme.ink }]}
      >
        {found ? text.restoreTitle : text.title}
      </Text>
      {found ? (
        <>
          {say(text.found(dateLong(found.saved), contentsOf(found.everything)), theme.ink)}
          {current !== '' && say(text.replaces(current))}
          <View style={styles.row}>
            <SheetButton label={text.cancel} theme={theme} onPress={cancel} />
            <SheetButton label={text.restore} theme={theme} primary onPress={restore} />
          </View>
        </>
      ) : (
        <>
          {say(text.about)}
          {message && say(message, theme.ink)}
          <SheetButton label={text.save} theme={theme} primary onPress={save} />
          <SheetButton label={text.choose} theme={theme} onPress={choose} />
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
