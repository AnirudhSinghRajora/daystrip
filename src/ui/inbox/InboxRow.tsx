import CalendarPlus from 'lucide-react-native/icons/calendar-plus';
import { type AccessibilityActionEvent, StyleSheet, Text, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { LinearTransition } from 'react-native-reanimated';
import type { InboxTask } from '../../domain/inbox';
import { strings } from '../../strings';
import { taskIcons } from '../taskIcons';
import { blockColors, blockInk, type Theme, type } from '../theme';
import { formatDuration } from '../useTimeFormat';
import { type InboxDragControls, useRowGestures } from './useInboxDrag';

const text = strings.inbox;

interface Props {
  item: InboxTask;
  /** On its way to the day. */
  carried: boolean;
  theme: Theme;
  controls: InboxDragControls;
  onPick: (item: InboxTask) => void;
  onDelete: (item: InboxTask) => void;
}

export function InboxRow({ item, carried, theme, controls, onPick, onDelete }: Props) {
  const gestures = useRowGestures(item, controls, () => onPick(item));
  const Icon = taskIcons[item.icon];
  const duration = formatDuration(item.duration);
  const onAction = ({ nativeEvent }: AccessibilityActionEvent) =>
    nativeEvent.actionName === 'delete' ? onDelete(item) : onPick(item);
  return (
    <GestureDetector gesture={gestures}>
      <Animated.View
        layout={LinearTransition.duration(180)}
        accessible
        accessibilityRole="button"
        accessibilityLabel={`${item.title}, ${duration}`}
        accessibilityActions={[
          { name: 'activate', label: text.pickTime },
          { name: 'delete', label: strings.delete },
        ]}
        onAccessibilityAction={onAction}
        style={[styles.row, { backgroundColor: theme.chip, opacity: carried ? 0.3 : 1 }]}
      >
        <View style={[styles.badge, { backgroundColor: blockColors[item.color] }]}>
          <Icon size={19} color={blockInk} strokeWidth={2.3} />
        </View>
        <Text
          numberOfLines={2}
          maxFontSizeMultiplier={1.4}
          style={[type.block, styles.title, { color: theme.ink }]}
        >
          {item.title}
        </Text>
        <Text maxFontSizeMultiplier={1.4} style={[type.small, { color: theme.muted }]}>
          {duration}
        </Text>
        <CalendarPlus size={19} color={theme.muted} strokeWidth={2.3} />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    paddingVertical: 8,
    paddingLeft: 10,
    paddingRight: 14,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  badge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1 },
});
