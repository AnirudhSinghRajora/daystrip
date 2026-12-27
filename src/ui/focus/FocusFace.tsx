import ChevronDown from 'lucide-react-native/icons/chevron-down';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { taskIcons } from '../taskIcons';
import { space, type } from '../theme';
import { formatDuration, type TimeFormat } from '../useTimeFormat';
import { FocusSteps } from './FocusSteps';

const text = strings.focus;

/** Colours for one side of the line between time left and time gone. */
export interface Paint {
  ink: string;
  main: string;
  onMain: string;
  side: string;
  /** What is behind the words. */
  behind: string;
}

interface Props {
  task: Task;
  next: Task | null;
  /** Seconds left, as `shownSeconds` gives them. */
  shown: number;
  /** False once the task reaches midnight. */
  canExtend: boolean;
  paint: Paint;
  format: TimeFormat;
  top: number;
  bottom: number;
  onClose: () => void;
  onExtend: () => void;
  onDone: () => void;
  onToggleStep: (index: number) => void;
}

/** The words and buttons. They are drawn twice, once in the colours for each side of the line. */
export const FocusFace = memo(function FocusFace(props: Props) {
  const { task, next, shown, canExtend, paint, format, top, bottom } = props;
  const { ink } = paint;
  const hasSteps = task.steps.length > 0;
  const Icon = taskIcons[task.icon];
  const end = task.start + task.duration;
  const over = shown === 0;
  const time = shown < 60 ? text.seconds(shown) : formatDuration(shown / 60);
  const headline = task.done ? text.done : over ? text.over : time;
  const detail = task.done
    ? ''
    : over
      ? canExtend
        ? text.overHint
        : ''
      : text.leftUntil(format.time(end));

  const button = (label: string, main: boolean, disabled: boolean, onPress: () => void) => (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        { flexGrow: main ? 2 : 1, backgroundColor: main ? paint.main : paint.side },
        { opacity: disabled ? 0.4 : pressed ? 0.7 : 1 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.3}
        style={[type.input, styles.label, { color: main ? paint.onMain : ink }]}
      >
        {label}
      </Text>
    </Pressable>
  );

  return (
    <View style={[styles.face, { paddingTop: top + space.s, paddingBottom: bottom + space.m }]}>
      <View style={styles.header}>
        <Pressable
          onPress={props.onClose}
          accessibilityRole="button"
          accessibilityLabel={strings.close}
          hitSlop={8}
          style={styles.close}
        >
          <ChevronDown size={28} color={ink} strokeWidth={2.4} />
        </Pressable>
        <Text maxFontSizeMultiplier={1.4} style={[type.body, { color: ink }]}>
          {strings.timeRange(format.time(task.start), format.time(end))}
        </Text>
      </View>
      <View style={hasSteps ? styles.above : styles.middle}>
        <Icon size={36} color={ink} strokeWidth={2.2} />
        <Text
          accessibilityRole="header"
          numberOfLines={hasSteps ? 2 : 3}
          maxFontSizeMultiplier={1.3}
          style={[type.title, styles.title, { color: ink }]}
        >
          {task.title}
        </Text>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          maxFontSizeMultiplier={1.1}
          style={[type.title, styles.time, hasSteps && styles.smallerTime, { color: ink }]}
        >
          {headline}
        </Text>
        <Text maxFontSizeMultiplier={1.4} style={[type.input, styles.detail, { color: ink }]}>
          {detail}
        </Text>
        {task.note !== '' && (
          <Text
            numberOfLines={hasSteps ? 2 : 6}
            maxFontSizeMultiplier={1.4}
            style={[type.body, styles.note, { color: ink }]}
          >
            {task.note}
          </Text>
        )}
      </View>
      {hasSteps && (
        <FocusSteps
          steps={task.steps}
          ink={ink}
          behind={paint.behind}
          onToggle={props.onToggleStep}
        />
      )}
      {next && (
        <Text
          numberOfLines={2}
          maxFontSizeMultiplier={1.4}
          style={[type.body, styles.next, { color: ink }, task.done && styles.hidden]}
        >
          {text.next(next.title, format.time(next.start))}
        </Text>
      )}
      <View style={[styles.row, task.done && styles.hidden]}>
        {button(text.extend, false, !canExtend, props.onExtend)}
        {button(text.finish, true, false, props.onDone)}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  face: { flex: 1, paddingHorizontal: space.m + 4 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  close: { width: 44, height: 44, marginLeft: -8, alignItems: 'center', justifyContent: 'center' },
  middle: { flex: 1, justifyContent: 'center' },
  above: { paddingTop: space.m },
  title: { fontSize: 30, letterSpacing: -0.6, marginTop: 14 },
  time: { fontSize: 104, lineHeight: 116, letterSpacing: -2.5 },
  smallerTime: { fontSize: 76, lineHeight: 86 },
  detail: { opacity: 0.85 },
  note: { marginTop: 10, lineHeight: 21 },
  next: { marginBottom: 14, opacity: 0.85 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  hidden: { opacity: 0 },
  button: {
    minHeight: 66,
    paddingHorizontal: 18,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 18 },
});
