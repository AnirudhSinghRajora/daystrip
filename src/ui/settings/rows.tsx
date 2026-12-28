import type { LucideIcon } from 'lucide-react-native';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import ExternalLink from 'lucide-react-native/icons/external-link';
import { Children, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { space, type Theme, type } from '../theme';
import { Switch } from './Switch';

const MAX_TEXT_SCALE = 1.6;

/** Settings that belong together, in one rounded block. */
export function Group(props: { title?: string; theme: Theme; children: ReactNode }) {
  const { title, theme, children } = props;
  return (
    <View style={styles.group}>
      {title && (
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={MAX_TEXT_SCALE}
          style={[type.body, styles.groupTitle, { color: theme.muted }]}
        >
          {title}
        </Text>
      )}
      <View style={[styles.rows, { backgroundColor: theme.ribbon }]}>
        {Children.toArray(children).map((row, index) => (
          <View
            // The rows of a group are fixed, so their place says which is which.
            // biome-ignore lint/suspicious/noArrayIndexKey: see above
            key={index}
            style={index > 0 && [styles.divided, { borderColor: theme.background }]}
          >
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}

function Words({ title, detail, theme }: { title: string; detail?: string; theme: Theme }) {
  return (
    <View style={styles.words}>
      <Text maxFontSizeMultiplier={MAX_TEXT_SCALE} style={[type.block, { color: theme.ink }]}>
        {title}
      </Text>
      {detail && (
        <Text maxFontSizeMultiplier={MAX_TEXT_SCALE} style={[type.small, { color: theme.muted }]}>
          {detail}
        </Text>
      )}
    </View>
  );
}

interface SwitchRowProps {
  title: string;
  detail?: string;
  on: boolean;
  disabled?: boolean;
  theme: Theme;
  onChange: (on: boolean) => void;
}

export function SwitchRow(props: SwitchRowProps) {
  const { title, detail, on, disabled = false, theme, onChange } = props;
  return (
    <Pressable
      onPress={() => onChange(!on)}
      disabled={disabled}
      accessible
      accessibilityRole="switch"
      accessibilityState={{ checked: on, disabled }}
      accessibilityLabel={title}
      accessibilityHint={detail}
      style={({ pressed }) => [styles.row, (pressed || disabled) && styles.pressed]}
    >
      <Words title={title} detail={detail} theme={theme} />
      <Switch on={on} theme={theme} />
    </Pressable>
  );
}

interface ChoiceRowProps {
  title: string;
  detail?: string;
  theme: Theme;
  children: ReactNode;
}

/** For more than two choices, which go below the words. */
export function ChoiceRow({ title, detail, theme, children }: ChoiceRowProps) {
  return (
    <View style={styles.choice}>
      <Words title={title} detail={detail} theme={theme} />
      {children}
    </View>
  );
}

interface LinkRowProps {
  title: string;
  detail?: string;
  Icon?: LucideIcon;
  /** Leaves the app. */
  outside?: boolean;
  theme: Theme;
  onPress: () => void;
}

export function LinkRow({ title, detail, Icon, outside, theme, onPress }: LinkRowProps) {
  const Arrow = outside ? ExternalLink : ChevronRight;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={outside ? 'link' : 'button'}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {Icon && <Icon size={22} color={theme.ink} strokeWidth={2.2} />}
      <Words title={title} detail={detail} theme={theme} />
      <Arrow size={outside ? 18 : 20} color={theme.muted} strokeWidth={2.4} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: { paddingHorizontal: space.m, marginTop: 22 },
  groupTitle: { marginBottom: 8, marginLeft: 4 },
  rows: { borderRadius: 19, overflow: 'hidden' },
  divided: { borderTopWidth: 1 },
  row: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  pressed: { opacity: 0.6 },
  words: { flex: 1, gap: 2 },
  choice: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14, gap: 10 },
});
