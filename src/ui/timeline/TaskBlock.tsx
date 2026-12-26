import Check from 'lucide-react-native/icons/check';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Lane } from '../../domain/layout';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { taskIcons } from '../taskIcons';
import { blockColors, blockInk, type Theme, type } from '../theme';
import { formatDuration, type TimeFormat } from '../useTimeFormat';
import { MAX_TEXT_SCALE, type Metrics } from './useMetrics';

const LANE_GAP = 4;
const MIN_HEIGHT = 22;

interface Props {
  task: Task;
  lane: Lane;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
}

/** How much fits: `tiny` has a small title, `roomy` adds the time on a second line. */
function sizeOf(duration: number): 'tiny' | 'snug' | 'roomy' {
  if (duration < 25) return 'tiny';
  return duration < 40 ? 'snug' : 'roomy';
}

export const TaskBlock = memo(function TaskBlock({ task, lane, metrics, format, theme }: Props) {
  const { title, start, duration, done } = task;
  const Icon = taskIcons[task.icon];
  const size = sizeOf(duration);
  const shared = lane.lanes > 1;
  const color = blockColors[task.color];
  const ink = done ? theme.doneInk : blockInk;

  const range = strings.timeRange(format.time(start), format.time(start + duration));
  const height = Math.max(duration * metrics.perMinute, MIN_HEIGHT) - 2;
  const laneWidth = metrics.track / lane.lanes;

  return (
    <View
      accessible
      accessibilityLabel={strings.taskSummary(title, range, formatDuration(duration))}
      accessibilityState={{ checked: done }}
      style={[
        styles.block,
        {
          top: start * metrics.perMinute,
          left: metrics.gutter + metrics.inset + lane.lane * laneWidth,
          width: laneWidth - (shared ? LANE_GAP : 0),
          height,
          borderRadius: Math.min(14, height / 2.4),
          backgroundColor: theme.ribbon,
        },
      ]}
    >
      <View
        style={[StyleSheet.absoluteFill, { backgroundColor: color, opacity: done ? 0.3 : 1 }]}
      />
      <View style={[styles.row, size === 'roomy' ? styles.top : styles.middle]}>
        <Icon size={(size === 'tiny' ? 14 : 20) * metrics.scale} color={ink} strokeWidth={2.2} />
        <View style={styles.text}>
          <Text
            numberOfLines={shared && duration >= 75 ? 2 : 1}
            maxFontSizeMultiplier={MAX_TEXT_SCALE}
            style={[
              size === 'tiny' ? type.blockSmall : type.block,
              { color: ink },
              done && styles.struck,
            ]}
          >
            {title}
          </Text>
          {size === 'roomy' && (
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={MAX_TEXT_SCALE}
              style={[type.small, styles.detail, { color: ink }]}
            >
              {shared ? format.time(start) : range}
            </Text>
          )}
        </View>
        {size !== 'roomy' && !shared && (
          <Text
            maxFontSizeMultiplier={MAX_TEXT_SCALE}
            style={[type.small, styles.detail, { color: ink }]}
          >
            {formatDuration(duration)}
          </Text>
        )}
        {done && (
          <Check size={(size === 'tiny' ? 15 : 20) * metrics.scale} color={ink} strokeWidth={2.8} />
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  block: { position: 'absolute', overflow: 'hidden' },
  row: { flex: 1, flexDirection: 'row', paddingHorizontal: 11, gap: 9 },
  top: { alignItems: 'flex-start', paddingTop: 10 },
  middle: { alignItems: 'center' },
  text: { flex: 1 },
  struck: { textDecorationLine: 'line-through' },
  detail: { opacity: 0.8 },
});
