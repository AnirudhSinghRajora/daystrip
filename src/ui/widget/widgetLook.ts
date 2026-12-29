import type { WidgetLook, WidgetShades } from '../../../modules/widget';
import type { Settings } from '../../domain/settings.ts';
import { type Theme, themeFor } from '../themes/index.ts';

const shadesOf = ({ dark, background, ribbon, ink, now }: Theme): WidgetShades => ({
  surface: ribbon,
  seam: dark ? background : ribbon,
  ink,
  accent: now,
});

const brightness = (color: string) =>
  [1, 3, 5].reduce((sum, at) => sum + Number.parseInt(color.slice(at, at + 2), 16), 0);

/**
 * How much of the ink makes the theme's muted colour. A widget has one stencil for all its
 * text, so quieter text can only be a thinner layer of the same ink.
 */
function mutedShare({ ribbon, ink, muted }: Theme): number {
  const paper = brightness(ribbon);
  return (brightness(muted) - paper) / (brightness(ink) - paper);
}

/** The chosen theme for the widgets. Android switches between its halves by itself. */
export function widgetLook({ theme, mode, black }: Pick<Settings, 'theme' | 'mode' | 'black'>) {
  const light = themeFor(theme, mode === 'dark', black);
  const dark = themeFor(theme, mode !== 'light', black);
  const look: WidgetLook = {
    light: shadesOf(light),
    dark: shadesOf(dark),
    blockInk: light.blockInk,
    // One picture serves both halves, so the one that needs more decides.
    muted: Math.max(mutedShare(light), mutedShare(dark)),
  };
  return { look, blocks: light.blocks };
}
