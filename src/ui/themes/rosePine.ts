import type { Palette } from './palette.ts';

/** Rosé Pine, Dawn and Main: https://github.com/rose-pine/palette (MIT). Some shades are changed so they are easy to read. */
export const rosePine: Palette = {
  light: {
    background: '#F2E9E1',
    ribbon: '#FFFAF3',
    elapsed: '#E7DEDA',
    tick: '#C2BDC4',
    chip: '#F2E9E1',
    raised: '#FFFAF3',
    ink: '#575279',
    muted: '#6A6781',
    now: '#975366',
    onNow: '#FFFAF3',
  },
  dark: {
    background: '#191724',
    ribbon: '#1F1D2E',
    elapsed: '#1C1A28',
    tick: '#403D52',
    chip: '#26233A',
    raised: '#26233A',
    ink: '#E0DEF4',
    muted: '#908CAA',
    now: '#EB6F92',
    onNow: '#191724',
  },
  blocks: {
    marigold: '#F6C177',
    coral: '#EB6F92',
    sky: '#9CCFD8',
    moss: '#528AA1',
    rose: '#EBBCBA',
    lagoon: '#C4A7E7',
  },
  blockInk: '#191724',
};
