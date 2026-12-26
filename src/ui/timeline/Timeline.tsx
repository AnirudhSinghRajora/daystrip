import { useMemo } from 'react';
import { View } from 'react-native';
import Animated, { type AnimatedRef } from 'react-native-reanimated';
import { assignLanes } from '../../domain/layout';
import type { Task } from '../../domain/task';
import type { Theme } from '../theme';
import type { TimeFormat } from '../useTimeFormat';
import { HourLabels } from './HourLabels';
import { NowLine } from './NowLine';
import { Ribbon } from './Ribbon';
import { TaskBlock } from './TaskBlock';
import type { Metrics } from './useMetrics';

const FULL_WIDTH = { lane: 0, lanes: 1 };

interface Props {
  tasks: Task[];
  now: number;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
  bottomInset: number;
  scrollRef: AnimatedRef<Animated.ScrollView>;
  onHeight: (height: number) => void;
}

export function Timeline(props: Props) {
  const { tasks, now, metrics, format, theme, bottomInset, scrollRef, onHeight } = props;
  const lanes = useMemo(() => assignLanes(tasks), [tasks]);
  // Screen readers go through tasks in this order.
  const ordered = useMemo(() => [...tasks].sort((a, b) => a.start - b.start), [tasks]);

  return (
    <Animated.ScrollView
      ref={scrollRef}
      showsVerticalScrollIndicator={false}
      onLayout={(event) => onHeight(event.nativeEvent.layout.height)}
      contentContainerStyle={{ paddingBottom: bottomInset }}
    >
      <View style={{ height: metrics.dayHeight }}>
        <HourLabels now={now} metrics={metrics} format={format} theme={theme} />
        <Ribbon now={now} metrics={metrics} theme={theme} />
        {ordered.map((task) => (
          <TaskBlock
            key={task.id}
            task={task}
            lane={lanes.get(task.id) ?? FULL_WIDTH}
            metrics={metrics}
            format={format}
            theme={theme}
          />
        ))}
        <NowLine now={now} metrics={metrics} format={format} theme={theme} />
      </View>
    </Animated.ScrollView>
  );
}
