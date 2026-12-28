import type { Settings } from '../../domain/settings.ts';
import { catppuccin } from './catppuccin.ts';
import { contrast } from './contrast.ts';
import { daystrip } from './daystrip.ts';
import { dracula } from './dracula.ts';
import { everforest } from './everforest.ts';
import { gruvbox } from './gruvbox.ts';
import { nord } from './nord.ts';
import type { Palette, Shades } from './palette.ts';
import { rosePine } from './rosePine.ts';

type Name = Settings['theme'];

export const palettes: Record<Name, Palette> = {
  daystrip,
  contrast,
  catppuccin,
  rosePine,
  everforest,
  nord,
  gruvbox,
  dracula,
};

export interface Theme extends Shades, Pick<Palette, 'blocks' | 'blockInk'> {
  dark: boolean;
}

function build(name: Name, dark: boolean, black: boolean): Theme {
  const { light, dark: night, blocks, blockInk } = palettes[name];
  const shades = dark ? night : light;
  return { ...shades, ...(dark && black && { background: '#000000' }), blocks, blockInk, dark };
}

const built = new Map<string, Theme>();

/** Always the same object for the same choices, so blocks don't redraw for nothing. */
export function themeFor(name: Name, dark: boolean, black: boolean): Theme {
  const key = `${name} ${dark} ${black}`;
  const theme = built.get(key) ?? build(name, dark, black);
  built.set(key, theme);
  return theme;
}
