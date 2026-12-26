import { useEffect } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { type Theme, type } from '../theme';

const SHOWN_MS = 6000;

interface Props {
  task: Task;
  bottom: number;
  /** Space on the right for the add button. */
  right: number;
  theme: Theme;
  onUndo: () => void;
  onExpire: () => void;
}

/** Offers a deleted task back for a few seconds, instead of asking before every delete. */
export function UndoBar({ task, bottom, right, theme, onUndo, onExpire }: Props) {
  const message = strings.deleted(task.title);

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(message);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let gone = false;
    // Phones can be set to give people longer to react.
    const wait = (ms: number) => {
      if (!gone) timer = setTimeout(onExpire, ms);
    };
    AccessibilityInfo.getRecommendedTimeoutMillis(SHOWN_MS).then(wait, () => wait(SHOWN_MS));
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, [message, onExpire]);

  return (
    <Animated.View
      entering={FadeInDown.springify().damping(18).stiffness(240)}
      exiting={FadeOutDown.duration(130)}
      style={[styles.bar, { bottom, right, backgroundColor: theme.raised }]}
    >
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
        style={[type.body, styles.message, { color: theme.ink }]}
      >
        {message}
      </Text>
      <Pressable
        onPress={onUndo}
        accessibilityRole="button"
        style={({ pressed }) => [styles.undo, { opacity: pressed ? 0.5 : 1 }]}
      >
        <Text maxFontSizeMultiplier={1.3} style={[type.block, { color: theme.now }]}>
          {strings.undo}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 14,
    height: 62,
    paddingLeft: 18,
    borderRadius: 21,
    flexDirection: 'row',
    alignItems: 'center',
    boxShadow: '0 8px 20px rgba(6, 20, 14, 0.28)',
  },
  message: { flex: 1 },
  undo: { height: 62, paddingHorizontal: 18, justifyContent: 'center' },
});
