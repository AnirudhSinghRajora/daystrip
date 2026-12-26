import type { Task } from '../domain/task';

/** Stands in until tasks can be added and saved. */
const rows: Array<[Task['title'], Task['icon'], Task['color'], number, number, boolean?]> = [
  ['Slow morning', 'sun', 'marigold', 450, 45, true],
  ['Coffee', 'coffee', 'coral', 500, 15, true],
  ['Write project outline', 'work', 'sky', 540, 120],
  ['Call Mum', 'call', 'rose', 675, 20],
  ['Lunch', 'meal', 'marigold', 780, 45],
  ['Study: chapter 4', 'study', 'lagoon', 870, 90],
  ['Laundry', 'home', 'sky', 900, 40],
  ['Gym', 'exercise', 'coral', 1080, 60],
  ['Cook dinner', 'meal', 'moss', 1170, 50],
  ['Guitar practice', 'music', 'rose', 1245, 30],
  ['Wind down', 'sleep', 'lagoon', 1350, 45],
];

export const sampleDay: Task[] = rows.map(
  ([title, icon, color, start, duration, done = false]) => ({
    id: title,
    title,
    icon,
    color,
    start,
    duration,
    done,
  }),
);
