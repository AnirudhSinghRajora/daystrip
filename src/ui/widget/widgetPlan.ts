import type { WidgetPlan, WidgetTask } from '../../../modules/widget';
import type { TaskStore } from '../../data';
import { addDays, type LocalDate } from '../../domain/day';
import type { InboxTask } from '../../domain/inbox';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import type { Theme } from '../theme';

/** How far ahead the widgets know. After that they ask to open the app. */
const DAYS = 14;

const toWidgetTask = (task: Task | InboxTask, theme: Theme): WidgetTask => ({
  id: task.id,
  title: task.title,
  icon: task.icon,
  color: theme.blocks[task.color],
  minutes: task.duration,
  remind: task.remind,
});

/** The coming days as the widgets need them, so they can follow the day without the app. */
export function widgetPlan(store: TaskStore, today: LocalDate, theme: Theme): WidgetPlan {
  const through = addDays(today, DAYS - 1);
  const days = [...store.daysFrom(today, through)].filter(([date]) => date <= through);
  return {
    through,
    days: {
      // Always there, so the widgets know which day the plan starts on.
      [today]: [],
      ...Object.fromEntries(
        days.map(([date, tasks]) => [
          date,
          tasks.map((task) => ({
            ...toWidgetTask(task, theme),
            start: task.start,
            done: task.done,
          })),
        ]),
      ),
    },
    inbox: store.inbox().map((task) => toWidgetTask(task, theme)),
    words: strings.widget,
  };
}
