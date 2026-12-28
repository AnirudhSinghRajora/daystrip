import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { assignLanes } from '../../domain/layout';
import { NO_DETAILS, type Task, type TaskColor, type TaskIcon } from '../../domain/task';
import { strings } from '../../strings';
import type { Theme } from '../theme';
import { BlockFace } from '../timeline/BlockFace';
import { blockBox, blockGeometry } from '../timeline/blockGeometry';
import { HourLabels } from '../timeline/HourLabels';
import { Ribbon } from '../timeline/Ribbon';
import { RulerTimes } from '../timeline/RulerTimes';
import { useMetrics } from '../timeline/useMetrics';
import { useTimeFormat } from '../useTimeFormat';
import { useSettings } from './useSettings';

const HEIGHT = 208;
/** The first minute in view. */
const FROM = 8 * 60 + 47;

const example = (
  id: keyof typeof strings.settings.examples,
  icon: TaskIcon,
  color: TaskColor,
  start: number,
  duration: number,
): Task => ({
  id,
  title: strings.settings.examples[id],
  icon,
  color,
  start,
  duration,
  done: false,
  remind: null,
  routine: null,
  ...NO_DETAILS,
});

/** A made-up morning: one task that is tapped, and one that shares its time. */
const TASKS = [
  example('breakfast', 'meal', 'marigold', 9 * 60, 30),
  example('report', 'work', 'sky', 9 * 60 + 45, 60),
  example('call', 'call', 'rose', 9 * 60 + 45, 45),
  example('walk', 'walk', 'moss', 11 * 60, 45),
  example('lunch', 'meal', 'coral', 12 * 60, 45),
];
const LANES = assignLanes(TASKS);
const TAPPED = 'report';

/** Drawn with the real timeline's own parts, so it can't promise anything the app won't do. */
export function Preview({ theme }: { theme: Theme }) {
  const metrics = useMetrics();
  const format = useTimeFormat();
  const { exactTimes } = useSettings();
  const tapped = TASKS.find((task) => task.id === TAPPED);
  const taken = useMemo(
    () => (exactTimes && tapped ? [tapped.start, tapped.start + tapped.duration] : []),
    [exactTimes, tapped],
  );
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.window, { height: HEIGHT * metrics.scale }]}
    >
      <View style={{ height: metrics.dayHeight, top: -FROM * metrics.perMinute }}>
        <HourLabels taken={taken} metrics={metrics} format={format} theme={theme} />
        <Ribbon passed={0} metrics={metrics} theme={theme} />
        {TASKS.map((task) => {
          const lane = LANES.get(task.id);
          if (!lane) return null;
          const { left, width } = blockBox(lane, metrics);
          const { height } = blockGeometry(task, width, metrics);
          return (
            <View
              key={task.id}
              style={[styles.block, { left, width, height, top: task.start * metrics.perMinute }]}
            >
              <BlockFace
                task={task}
                times={task}
                width={width}
                elapsed={0}
                outlined={task.id === TAPPED}
                metrics={metrics}
                format={format}
                theme={theme}
              />
            </View>
          );
        })}
        {exactTimes && tapped && (
          <View
            style={[
              styles.times,
              {
                top: tapped.start * metrics.perMinute,
                height: tapped.duration * metrics.perMinute,
              },
            ]}
          >
            <RulerTimes color={tapped.color} times={tapped} metrics={metrics} format={format} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  window: { overflow: 'hidden' },
  block: { position: 'absolute' },
  times: { position: 'absolute', left: 0, right: 0 },
});
