import History from 'lucide-react-native/icons/history';
import { type ComponentRef, useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import type { TaskIcon as Name } from '../../domain/icons';
import { strings } from '../../strings';
import type { Theme } from '../theme';
import type { Section } from './gridRows';
import { TaskIcon } from './TaskIcon';

const text = strings.icons;
const WIDTH = 48;
const HEIGHT = 42;
/** The room it takes in a sheet, with the gap after it. */
export const GROUP_BAR = HEIGHT + 14;

/** The icon that stands for each group. */
const SYMBOLS: Record<Exclude<Section, 'recent'>, Name> = {
  everyday: 'star',
  home: 'home',
  food: 'meal',
  health: 'heart-pulse',
  sport: 'basketball',
  work: 'work',
  people: 'users',
  errands: 'shopping-cart',
  travel: 'car',
  fun: 'palette',
  nature: 'paw-print',
};

interface Props {
  sections: readonly Section[];
  /** The one at the top of the list. */
  current: Section | undefined;
  theme: Theme;
  onJump: (section: Section) => void;
}

/** Jumps to a group, like the row on an emoji keyboard. */
export function GroupBar({ sections, current, theme, onJump }: Props) {
  const bar = useRef<ComponentRef<typeof ScrollView>>(null);
  const { width } = useWindowDimensions();
  const at = current ? sections.indexOf(current) : -1;
  useEffect(() => {
    if (at >= 0) bar.current?.scrollTo({ x: at * WIDTH - (width - WIDTH) / 2 });
  }, [at, width]);
  return (
    <ScrollView
      ref={bar}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.bar}
    >
      {sections.map((section) => {
        const on = section === current;
        const color = on ? theme.ribbon : theme.muted;
        return (
          <Pressable
            key={section}
            onPress={() => onJump(section)}
            accessibilityRole="button"
            accessibilityLabel={section === 'recent' ? text.recent : text.groups[section]}
            accessibilityState={{ selected: on }}
            style={[styles.group, on && { backgroundColor: theme.ink }]}
          >
            {section === 'recent' ? (
              <History size={21} color={color} strokeWidth={2.2} />
            ) : (
              <TaskIcon icon={SYMBOLS[section]} size={21} color={color} />
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bar: { flexGrow: 0, flexShrink: 0 },
  group: {
    width: WIDTH,
    height: HEIGHT,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
