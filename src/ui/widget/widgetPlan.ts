import type { WidgetPlan, WidgetTask } from '../../../modules/widget';
import type { TaskStore } from '../../data';
import { addDays, type LocalDate } from '../../domain/day';
import type { InboxTask } from '../../domain/inbox';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { drawings } from '../icons/drawings';
import { getSettings } from '../settings/useSettings';
import type { Theme } from '../themes';
import { widgetLook } from './widgetLook';

/** How far ahead the widgets know. After that they ask to open the app. */
const DAYS = 14;

const toWidgetTask = (task: Task | InboxTask, blocks: Theme['blocks']): WidgetTask => ({
  id: task.id,
  title: task.title,
  icon: task.icon,
  color: blocks[task.color],
  minutes: task.duration,
  remind: task.remind,
});

/** The coming days as the widgets need them, so they can follow the day without the app. */
export function widgetPlan(store: TaskStore, today: LocalDate): WidgetPlan {
  const settings = getSettings();
  const { look, blocks } = widgetLook(settings);
  const through = addDays(today, DAYS - 1);
  const days = [...store.daysFrom(today, through)].filter(([date]) => date <= through);
  const inbox = store.inbox();
  const used = new Set([...days.flatMap(([, tasks]) => tasks), ...inbox].map(({ icon }) => icon));
  return {
    through,
    days: {
      // Always there, so the widgets know which day the plan starts on.
      [today]: [],
      ...Object.fromEntries(
        days.map(([date, tasks]) => [
          date,
          tasks.map((task) => ({
            ...toWidgetTask(task, blocks),
            start: task.start,
            done: task.done,
          })),
        ]),
      ),
    },
    inbox: inbox.map((task) => toWidgetTask(task, blocks)),
    icons: Object.fromEntries([...used].map((icon) => [icon, drawings[icon]])),
    words: strings.widget,
    look,
    reminders: settings.reminderLook,
  };
}
