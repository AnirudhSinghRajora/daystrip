import { Platform, type TextStyle, useColorScheme } from 'react-native';
import { useSetting } from './settings/useSettings';
import { type Theme, themeFor } from './themes';

export type { Theme } from './themes';

/** The colours to draw with, as chosen in the settings. */
export function useTheme(): Theme {
  const phone = useColorScheme();
  const name = useSetting('theme');
  const mode = useSetting('mode');
  const black = useSetting('black');
  return themeFor(name, (mode === 'phone' ? phone : mode) === 'dark', black);
}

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
