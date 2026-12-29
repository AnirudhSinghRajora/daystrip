import Repeat from 'lucide-react-native/icons/repeat';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Times } from '../../domain/adjust';
import { progressOf } from '../../domain/steps';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { TaskIcon } from '../icons/TaskIcon';
import { useSetting } from '../settings/useSettings';
import { type } from '../theme';
import { formatDuration, type TimeFormat } from '../useTimeFormat';
import type { BlockShape } from './blockShape';
import { MAX_TEXT_SCALE } from './useMetrics';

const textStyle = { normal: type.block, small: type.blockSmall, tiny: type.label } as const;

interface Props {
  task: Task;
  /** Where the task is now, which differs from the task itself during a drag. */
  times: Times;
  shape: BlockShape;
  format: TimeFormat;
  scale: number;
  ink: string;
  /** The ring that completes the task. */
  ring: ReactNode;
}

export function BlockContent({ task, times, shape, format, scale, ink, ring }: Props) {
  const { start, duration } = times;
  const { done } = task;
  const startTimes = useSetting('startTimes');
  const progress = progressOf(task.steps);
  const below = [
    strings.timeRange(format.time(start), format.time(start + duration)),
    progress && strings.details.progressShort(progress.done, progress.total),
  ];
  const icon = shape.icon && (
    <TaskIcon
      icon={task.icon}
      size={(shape.smallRing ? 14 : 20) * scale}
      color={ink}
      strokeWidth={2.2}
    />
  );
  const title = (
    <Text
      numberOfLines={shape.titleLines}
      maxFontSizeMultiplier={MAX_TEXT_SCALE}
      style={[textStyle[shape.text], { color: ink }, done && styles.struck]}
    >
      {task.title}
    </Text>
  );
  const small = (text: string) => (
    <Text
      numberOfLines={1}
      maxFontSizeMultiplier={MAX_TEXT_SCALE}
      style={[type.small, styles.detail, { color: ink }]}
    >
      {text}
    </Text>
  );
  const length = shape.length && (
    <View style={[styles.length, shape.range && styles.beside]}>
      {task.routine && <Repeat size={12 * scale} color={ink} strokeWidth={2.4} opacity={0.8} />}
      {small(startTimes && shape.crowded ? format.bare(start) : formatDuration(duration))}
    </View>
  );

  if (shape.layout === 'stack') {
    return (
      <View style={[styles.stack, shape.smallRing && styles.compact]}>
        <View style={[styles.header, shape.smallRing && styles.compactHeader]}>
          {icon || <View />}
          <View style={styles.end}>
            {shape.length === 'beside' && length}
            {ring}
          </View>
        </View>
        {title}
        {shape.length === 'below' && length}
      </View>
    );
  }
  return (
    <View
      style={[styles.row, shape.range ? styles.top : styles.middle, !shape.icon && styles.tight]}
    >
      {icon}
      <View style={styles.text}>
        {title}
        {shape.range && small(below.filter(Boolean).join('  ·  '))}
      </View>
      {length}
      {ring}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', paddingHorizontal: 11, gap: 9 },
  tight: { paddingLeft: 9, paddingRight: 7, gap: 5 },
  top: { alignItems: 'flex-start', paddingTop: 10 },
  middle: { alignItems: 'center' },
  text: { flex: 1 },
  stack: { flex: 1, paddingHorizontal: 9, paddingTop: 8 },
  compact: { paddingHorizontal: 6, paddingTop: 6 },
  compactHeader: { marginBottom: 3 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  end: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  struck: { textDecorationLine: 'line-through' },
  detail: { opacity: 0.8 },
  length: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  // Lines it up with the middle of the ring.
  beside: { marginTop: 4 },
});
