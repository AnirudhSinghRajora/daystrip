import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { currentTask } from '../../domain/focus';
import type { Task } from '../../domain/task';
import { tick } from '../haptics';
import type { Theme } from '../theme';
import type { TimeFormat } from '../useTimeFormat';
import { barBox, FocusBar } from './FocusBar';
import { FocusScreen } from './FocusScreen';

interface Props {
  /** Today's tasks, or null while another day is on screen. */
  tasks: readonly Task[] | null;
  now: number;
  /** False while something else needs the space. */
  visible: boolean;
  /** Bottom edge of the buttons it sits beside. */
  barBottom: number;
  topInset: number;
  bottomInset: number;
  format: TimeFormat;
  theme: Theme;
  onExtend: (task: Task, duration: number) => void;
  onDone: (task: Task) => void;
  onSteps: (task: Task, steps: Task['steps']) => void;
  /** Whether the countdown covers the day. */
  onOpen: (open: boolean) => void;
}

/** A small bar for the current task, which opens into a full-screen countdown. */
export function Focus(props: Props) {
  const { tasks, now, visible, barBottom, onExtend, onDone, onOpen, ...rest } = props;
  const [screen, setScreen] = useState<{ width: number; height: number } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const onClosed = useCallback(() => setOpenId(null), []);

  // Stays with the task that was opened, even once its time is up or another begins.
  const open = tasks?.find((task) => task.id === openId);
  const isOpen = !!open;
  useEffect(() => onOpen(isOpen), [isOpen, onOpen]);
  const current = tasks && currentTask(tasks, now);
  const box = screen && barBox(screen, barBottom);
  return (
    <View
      pointerEvents="box-none"
      style={StyleSheet.absoluteFill}
      onLayout={({ nativeEvent: { layout } }) =>
        setScreen({ width: layout.width, height: layout.height })
      }
    >
      {box && current && visible && !open && (
        <FocusBar
          task={current}
          minutesLeft={current.start + current.duration - now}
          box={box}
          theme={rest.theme}
          onPress={() => {
            tick();
            setOpenId(current.id);
          }}
        />
      )}
      {box && tasks && open && (
        <FocusScreen
          key={open.id}
          task={open}
          tasks={tasks}
          now={now}
          screen={screen}
          from={box}
          onExtend={onExtend}
          onDone={onDone}
          onClosed={onClosed}
          {...rest}
        />
      )}
    </View>
  );
}
