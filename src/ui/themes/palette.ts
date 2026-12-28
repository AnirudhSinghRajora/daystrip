import type { TaskColor } from '../../domain/task.ts';

/** The colours of one half of a theme. Always `#RRGGBB`. */
export interface Shades {
  background: string;
  /** The day itself, and other large panels. */
  ribbon: string;
  /** The part of the day that has passed. */
  elapsed: string;
  /** Marks on the ruler. */
  tick: string;
  /** Buttons and fields on a panel. In light themes it can be the same as the background. */
  chip: string;
  /** Small panels over the timeline, and buttons right on the background. */
  raised: string;
  ink: string;
  muted: string;
  /** The current time and the most important button. */
  now: string;
  onNow: string;
}

/** One theme. `themes.test.ts` checks that everything on it can be read. */
export interface Palette {
  light: Shades;
  dark: Shades;
  /** The same in light and dark. */
  blocks: Record<TaskColor, string>;
  /** Text on a block. */
  blockInk: string;
}
