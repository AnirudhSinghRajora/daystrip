import { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  type NativeScrollEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { recentIcons, rememberIcon } from '../../data';
import { findIcons } from '../../domain/findIcons';
import type { TaskIcon } from '../../domain/icons';
import type { TaskColor } from '../../domain/task';
import { strings } from '../../strings';
import { tick } from '../haptics';
import { space, type Theme, type } from '../theme';
import { GROUP_BAR, GroupBar } from './GroupBar';
import {
  foundRows,
  GROUPS,
  type GridRow,
  gridRows,
  ROW_HEIGHT,
  rowOffsets,
  type Section,
  sectionAt,
} from './gridRows';
import { IconRow } from './IconRow';
import { SearchField } from './SearchField';

const text = strings.icons;
/** Room for one icon, so a finger can hit it. */
const CELL = 52;

interface Props {
  selected: TaskIcon;
  color: TaskColor;
  theme: Theme;
  onPick: (icon: TaskIcon) => void;
  /** Goes back to the icon that fits the name. Left out when that is the one it has. */
  onAutomatic: (() => void) | undefined;
  /** The keyboard is about to open. */
  onFocus: () => void;
}

/** Every icon, by group or by searching. */
export function IconPicker({ selected, color, theme, onPick, onAutomatic, onFocus }: Props) {
  const { width, height } = useWindowDimensions();
  const columns = Math.max(5, Math.floor((width - 2 * space.m) / CELL));
  const list = useRef<FlatList<GridRow>>(null);
  const [query, setQuery] = useState('');
  // Stays as it was when the picker opened, so nothing moves under a finger.
  const [recent] = useState(recentIcons);
  const all = useMemo(() => gridRows(recent, columns), [recent, columns]);
  const sections = recent.length > 0 ? (['recent', ...GROUPS] as const) : GROUPS;
  const [current, setCurrent] = useState<Section | undefined>(sections[0]);
  const tapped = useRef<Section | null>(null);

  const searching = query.trim() !== '';
  const rows = useMemo(
    () => (searching ? foundRows(findIcons(query, text.words), columns) : all),
    [searching, query, columns, all],
  );
  const offsets = useMemo(() => rowOffsets(rows), [rows]);

  const pick = useCallback(
    (icon: TaskIcon) => {
      tick();
      rememberIcon(icon);
      onPick(icon);
    },
    [onPick],
  );
  const onScroll = ({ contentOffset, contentSize, layoutMeasurement }: NativeScrollEvent) => {
    if (searching) return;
    const scroll = { y: contentOffset.y, end: contentSize.height - layoutMeasurement.height };
    const section = sectionAt(rows, offsets, scroll, tapped.current);
    if (section !== tapped.current) tapped.current = null;
    setCurrent(section);
  };

  return (
    <>
      <View style={styles.top}>
        <SearchField
          value={query}
          theme={theme}
          onChange={(value) => {
            setQuery(value);
            tapped.current = null;
            setCurrent(sections[0]);
            list.current?.scrollToOffset({ offset: 0, animated: false });
          }}
          onFocus={onFocus}
        />
        {onAutomatic && (
          <Pressable
            onPress={onAutomatic}
            accessibilityRole="button"
            accessibilityHint={text.automaticHint}
            style={[styles.automatic, { backgroundColor: theme.chip }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={[type.body, { color: theme.ink }]}>
              {text.automatic}
            </Text>
          </Pressable>
        )}
      </View>
      {!searching && (
        <GroupBar
          sections={sections}
          current={current}
          theme={theme}
          onJump={(section) => {
            tick();
            tapped.current = section;
            setCurrent(section);
            const index = all.findIndex((row) => row.section === section);
            list.current?.scrollToOffset({ offset: offsets[index] ?? 0, animated: false });
          }}
        />
      )}
      <FlatList
        ref={list}
        data={rows}
        keyExtractor={(row) =>
          row.kind === 'title' ? row.section : `${row.section} ${row.icons[0]}`
        }
        renderItem={({ item }) => (
          <IconRow
            row={item}
            columns={columns}
            selected={item.kind === 'icons' && item.icons.includes(selected) ? selected : null}
            color={color}
            theme={theme}
            onPick={pick}
          />
        )}
        getItemLayout={(_, index) => ({
          index,
          offset: offsets[index] ?? 0,
          length: ROW_HEIGHT[rows[index]?.kind ?? 'icons'],
        })}
        initialNumToRender={10}
        windowSize={7}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onScroll={({ nativeEvent }) => onScroll(nativeEvent)}
        scrollEventThrottle={32}
        // The last update before it stops may have been skipped.
        onScrollEndDrag={({ nativeEvent }) => onScroll(nativeEvent)}
        onMomentumScrollEnd={({ nativeEvent }) => onScroll(nativeEvent)}
        ListEmptyComponent={
          <Text
            accessibilityLiveRegion="polite"
            maxFontSizeMultiplier={1.4}
            style={[type.body, styles.none, { color: theme.muted }]}
          >
            {text.none}
          </Text>
        }
        // Always as tall, so the panel doesn't jump while searching. Gives way to the keyboard.
        style={[styles.grid, { height: height * 0.5 + (searching ? GROUP_BAR : 0) }]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', gap: 8 },
  automatic: { borderRadius: 14, paddingHorizontal: 14, justifyContent: 'center' },
  grid: { flexGrow: 0, flexShrink: 1 },
  none: { paddingTop: 22, textAlign: 'center' },
});
