import type { Palette } from './palette.ts';

/** Catppuccin, Latte and Mocha: https://github.com/catppuccin/palette (MIT). Some shades are changed so they are easy to read. */
export const catppuccin: Palette = {
  light: {
    background: '#DCE0E8',
    ribbon: '#EFF1F5',
    elapsed: '#D2D6DF',
    tick: '#ACB0BE',
    chip: '#DCE0E8',
    raised: '#EFF1F5',
    ink: '#4C4F69',
    muted: '#5C5F77',
    now: '#C50E36',
    onNow: '#EFF1F5',
  },
  dark: {
    background: '#11111B',
    ribbon: '#1E1E2E',
    elapsed: '#171724',
    tick: '#45475A',
    chip: '#313244',
    raised: '#313244',
    ink: '#CDD6F4',
    muted: '#A6ADC8',
    now: '#FAB387',
    onNow: '#11111B',
  },
  blocks: {
    marigold: '#F9E2AF',
    coral: '#EBA0AC',
    sky: '#89B4FA',
    moss: '#A6E3A1',
    rose: '#F5C2E7',
    lagoon: '#94E2D5',
  },
  blockInk: '#11111B',
};
