import InboxIcon from 'lucide-react-native/icons/inbox';
import Trash from 'lucide-react-native/icons/trash-2';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Repeat } from '../../domain/routine';
import { strings } from '../../strings';
import { type Theme, type } from '../theme';
import { SheetButton } from './SheetButton';

export interface Scope {
  label: string;
  /** Changes the rule from this day on, instead of only this day's task. */
  following: boolean;
}

/** The ways to save, with the safest first. */
export function saveScopes(state: {
  adding: boolean;
  savedRepeat: Repeat | null;
  /** The rule itself was changed. */
  changed: boolean;
  /** Only this one day can change. */
  single: boolean;
}): [Scope, ...Scope[]] {
  if (state.adding) return [{ label: strings.addToDay, following: false }];
  if (!state.savedRepeat) return [{ label: strings.save, following: state.changed }];
  const only = { label: strings.repeat.saveOnlyThis, following: false };
  const following = { label: strings.repeat.saveFollowing, following: true };
  if (state.single) return [only];
  return state.changed ? [following] : [only, following];
}

interface Props {
  scopes: readonly Scope[];
  /** The task has no name yet. */
  disabled: boolean;
  theme: Theme;
  onSave: (following: boolean) => void;
  /** Keeps the task without a time. Undefined where it can't be. */
  onInbox: (() => void) | undefined;
  onDelete: (() => void) | undefined;
}

/** What to do with the task, side by side so the sheet stays short over a keyboard. */
export function SheetActions({ scopes, disabled, theme, onSave, onInbox, onDelete }: Props) {
  const side = (
    Icon: typeof Trash,
    label: string,
    off: boolean,
    act: () => void,
    word?: string,
  ) => {
    const color = off ? theme.muted : theme.ink;
    return (
      <Pressable
        onPress={act}
        disabled={off}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: off }}
        style={({ pressed }) => [
          styles.side,
          { backgroundColor: theme.chip, opacity: pressed ? 0.6 : 1 },
        ]}
      >
        <Icon size={20} color={color} strokeWidth={2.4} />
        {word && (
          <Text maxFontSizeMultiplier={1.4} style={[type.block, { color }]}>
            {word}
          </Text>
        )}
      </Pressable>
    );
  };
  return (
    <View style={styles.row}>
      {onDelete && side(Trash, strings.delete, false, onDelete)}
      {onInbox && side(InboxIcon, strings.inbox.keep, disabled, onInbox, strings.inbox.title)}
      <View style={styles.main}>
        {scopes.map(({ label, following }, index) => (
          <SheetButton
            key={label}
            label={label}
            theme={theme}
            primary={index === 0}
            disabled={disabled}
            onPress={() => onSave(following)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  side: {
    minWidth: 54,
    minHeight: 54,
    paddingHorizontal: 15,
    borderRadius: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  main: { flexGrow: 1, flexBasis: 140, gap: 8 },
});
