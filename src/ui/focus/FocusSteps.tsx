import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { firstShown, progressOf } from '../../domain/steps';
import type { Step } from '../../domain/task';
import { strings } from '../../strings';
import { StepCircle } from '../StepCircle';
import { space, type } from '../theme';

const ROW = 46;
const MAX_TEXT_SCALE = 1.4;

interface Props {
  steps: readonly Step[];
  ink: string;
  behind: string;
  onToggle: (index: number) => void;
}

/**
 * The next few steps, as many as fit. It moves along as they are ticked instead of
 * scrolling, because the face is drawn twice and both have to show the same thing.
 */
export function FocusSteps({ steps, ink, behind, onToggle }: Props) {
  const { fontScale } = useWindowDimensions();
  const [height, setHeight] = useState(0);
  const row = ROW * Math.min(fontScale, MAX_TEXT_SCALE);
  const room = Math.max(1, Math.floor(height / row) - 1);
  const from = firstShown(steps, room);
  const progress = progressOf(steps);
  if (!progress) return null;
  return (
    <View
      style={styles.list}
      onLayout={({ nativeEvent: { layout } }) => setHeight(Math.round(layout.height))}
    >
      <Text
        maxFontSizeMultiplier={MAX_TEXT_SCALE}
        style={[type.block, styles.count, { color: ink }]}
      >
        {strings.details.progress(progress.done, progress.total)}
      </Text>
      {height > 0 &&
        steps.slice(from, from + room).map(({ title, done }, at) => (
          <Pressable
            // biome-ignore lint/suspicious/noArrayIndexKey: a step is only known by its place
            key={from + at}
            onPress={() => onToggle(from + at)}
            accessibilityRole="checkbox"
            accessibilityLabel={title}
            accessibilityState={{ checked: done }}
            style={({ pressed }) => [styles.row, { height: row, opacity: pressed ? 0.6 : 1 }]}
          >
            <StepCircle done={done} ink={ink} behind={behind} />
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={MAX_TEXT_SCALE}
              style={[type.input, styles.title, { color: ink }, done && styles.done]}
            >
              {title}
            </Text>
          </Pressable>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, overflow: 'hidden', marginTop: space.m },
  count: { opacity: 0.85, paddingBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  title: { flex: 1, fontSize: 18 },
  done: { textDecorationLine: 'line-through', opacity: 0.65 },
});
