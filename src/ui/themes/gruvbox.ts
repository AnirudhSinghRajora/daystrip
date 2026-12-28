import type { Palette } from './palette.ts';

/** Gruvbox: https://github.com/morhetz/gruvbox (MIT/X11). Some shades are changed so they are easy to read. */
export const gruvbox: Palette = {
  light: {
    background: '#EBDBB2',
    ribbon: '#FBF1C7',
    elapsed: '#DFD0A9',
    tick: '#BDAE93',
    chip: '#EBDBB2',
    raised: '#FBF1C7',
    ink: '#3C3836',
    muted: '#665C54',
    now: '#AC3903',
    onNow: '#FBF1C7',
  },
  dark: {
    background: '#1D2021',
    ribbon: '#282828',
    elapsed: '#222424',
    tick: '#504945',
    chip: '#3C3836',
    raised: '#3C3836',
    ink: '#EBDBB2',
    muted: '#AFA18E',
    now: '#FE8019',
    onNow: '#1D2021',
  },
  blocks: {
    marigold: '#FABD2F',
    coral: '#FB4934',
    sky: '#83A598',
    moss: '#B8BB26',
    rose: '#D3869B',
    lagoon: '#8EC07C',
  },
  blockInk: '#1D2021',
};
