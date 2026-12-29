import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { iconName } from '../../domain/findIcons';
import type { TaskIcon as Name } from '../../domain/icons';
import type { TaskColor } from '../../domain/task';
import { strings } from '../../strings';
import { type Theme, type } from '../theme';
import { type GridRow, ROW_HEIGHT } from './gridRows';
import { TaskIcon } from './TaskIcon';

const text = strings.icons;

interface Props {
  row: GridRow;
  columns: number;
  /** The icon the task has now, if it is in this row. */
  selected: Name | null;
  color: TaskColor;
  theme: Theme;
  onPick: (icon: Name) => void;
}

/** One line of the picker: a title, or as many icons as fit. */
export const IconRow = memo(({ row, columns, selected, color, theme, onPick }: Props) => {
  if (row.kind === 'title') {
    return (
      <View style={styles.title}>
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={1.4}
          style={[type.small, { color: theme.muted }]}
        >
          {row.section === 'recent' ? text.recent : text.groups[row.section]}
        </Text>
      </View>
    );
  }
  return (
    <View style={styles.row}>
      {row.icons.map((icon) => {
        const on = icon === selected;
        return (
          <Pressable
            key={icon}
            onPress={() => onPick(icon)}
            accessibilityRole="button"
            accessibilityLabel={iconName(text.words[icon])}
            accessibilityState={{ selected: on }}
            style={[styles.cell, { width: `${100 / columns}%` }]}
          >
            {({ pressed }) => (
              <View
                style={[
                  styles.tile,
                  pressed && { backgroundColor: theme.chip },
                  on && { backgroundColor: theme.blocks[color] },
                ]}
              >
                <TaskIcon
                  icon={icon}
                  size={25}
                  color={on ? theme.blockInk : theme.ink}
                  strokeWidth={2}
                />
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
});
IconRow.displayName = 'IconRow';

const styles = StyleSheet.create({
  title: { height: ROW_HEIGHT.title, justifyContent: 'flex-end', paddingBottom: 6 },
  row: { height: ROW_HEIGHT.icons, flexDirection: 'row' },
  cell: { height: ROW_HEIGHT.icons, alignItems: 'center', justifyContent: 'center' },
  tile: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
