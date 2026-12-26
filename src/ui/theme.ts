import { Platform, type TextStyle, useColorScheme } from 'react-native';
import type { TaskColor } from '../domain/task';

const light = {
  dark: false,
  background: '#E6EBE8',
  ribbon: '#FBFDFC',
  elapsed: '#D3DCD7',
  tick: '#B4C1BA',
  chip: '#E6EBE8',
  /** Small panels floating over the timeline. */
  raised: '#FFFFFF',
  ink: '#10201A',
  muted: '#54655D',
  now: '#D93A14',
  onNow: '#FFFFFF',
  /** Text on the pale version of a block, once its task is done. */
  doneInk: '#10201A',
};
export type Theme = typeof light;

const dark: Theme = {
  dark: true,
  background: '#0C1310',
  ribbon: '#1B2621',
  elapsed: '#131C18',
  tick: '#3C4C44',
  chip: '#2A3831',
  raised: '#2A3831',
  ink: '#EAF2EE',
  muted: '#9AACA3',
  now: '#FF6B45',
  onNow: '#10201A',
  doneInk: '#EAF2EE',
};

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

/** The same in both themes. Text on a block is always `blockInk`. */
export const blockColors: Record<TaskColor, string> = {
  marigold: '#F6BC3B',
  coral: '#FF8E72',
  sky: '#7CC0F5',
  moss: '#8ACB86',
  rose: '#F5A3C4',
  lagoon: '#4FC4B7',
};
export const blockInk = '#10201A';

/** iOS finds a font by its own family name, Android by the name set in app.json. */
const fontFamily = Platform.select({ ios: 'Bricolage Grotesque', default: 'BricolageGrotesque' });

export const type = {
  title: { fontFamily, fontWeight: '700', fontSize: 36, letterSpacing: -1 },
  block: { fontFamily, fontWeight: '700', fontSize: 16 },
  input: { fontFamily, fontWeight: '700', fontSize: 21 },
  blockSmall: { fontFamily, fontWeight: '700', fontSize: 13 },
  body: { fontFamily, fontWeight: '500', fontSize: 15 },
  small: { fontFamily, fontWeight: '500', fontSize: 13, fontVariant: ['tabular-nums'] },
  label: { fontFamily, fontWeight: '700', fontSize: 11.5, fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

/** How blocks move: quick, with a slight overshoot. */
export const SPRING = { mass: 0.7, damping: 19, stiffness: 240 } as const;

/** Without a limit, a quick flick to scroll also counts as a tap. */
export const TAP_SLOP = 10;

/** Six short buttons fit side by side up to this text size. Beyond it, use two rows. */
export const ONE_ROW_TEXT = 1.1;

export const space = { s: 8, m: 16 } as const;
