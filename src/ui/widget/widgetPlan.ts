import type { WidgetCard, WidgetPlan } from '../../../modules/widget';
import type { TaskStore } from '../../data';
import { addDays, type LocalDate } from '../../domain/day';
import { type Ahead, type Glance, glancesFrom } from '../../domain/glance';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { blockColors } from '../theme';
import { formatDuration, type TimeFormat } from '../useTimeFormat';

/** How far ahead the widget knows. After that it asks to open the app. */
const DAYS = 14;

const text = strings.widget;

const look = ({ title, icon, color }: Task) => ({ title, icon, color: blockColors[color] });

/** Turns what the widget will show into words and colours, so the native side needs neither. */
export function widgetPlan(store: TaskStore, format: TimeFormat, today: LocalDate): WidgetPlan {
  const through = addDays(today, DAYS - 1);
  const glances = glancesFrom(store.daysFrom(today, addDays(today, DAYS)), today, DAYS);

  const now = (task: Task): WidgetCard => ({
    ...look(task),
    line: text.until(format.time(task.start + task.duration)),
    from: task.start,
    to: task.start + task.duration,
  });
  const later = ({ task, tomorrow }: Ahead, isNext: boolean): WidgetCard => {
    const time = format.time(task.start);
    return {
      ...look(task),
      line: tomorrow ? text.tomorrow(time) : isNext ? text.next(time) : time,
    };
  };
  const cards = ({ current, ahead, planned }: Glance): WidgetCard[] => {
    const following = ahead.map((item, index) => later(item, index === 0));
    if (current) return [now(current), ...following];
    if (ahead.some(({ tomorrow }) => !tomorrow)) return following;
    return [{ title: planned ? strings.nothingAhead : text.empty }, ...following];
  };

  const longest = Math.max(0, ...glances.map(({ current }) => current?.duration ?? 0));
  return {
    through,
    left: Array.from({ length: longest + 1 }, (_, minutes) =>
      strings.focus.left(formatDuration(minutes)),
    ),
    entries: glances.map((glance) => ({ date: glance.date, at: glance.at, cards: cards(glance) })),
  };
}
