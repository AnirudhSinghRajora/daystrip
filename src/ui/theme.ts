import { Platform, type TextStyle, useColorScheme } from 'react-native';

const light = {
  background: '#E6EBE8',
  ink: '#10201A',
  muted: '#54655D',
};
export type Theme = typeof light;

const dark: Theme = {
  background: '#0C1310',
  ink: '#EAF2EE',
  muted: '#9AACA3',
};

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

/** iOS finds a font by its own family name, Android by the name set in app.json. */
const fontFamily = Platform.select({ ios: 'Bricolage Grotesque', default: 'BricolageGrotesque' });

export const type = {
  title: { fontFamily, fontWeight: '700', fontSize: 36, letterSpacing: -1 },
  body: { fontFamily, fontWeight: '500', fontSize: 15 },
} satisfies Record<string, TextStyle>;

export const space = { s: 8, m: 16 } as const;
