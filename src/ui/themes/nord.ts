import type { Palette } from './palette.ts';

/** Nord: https://github.com/nordtheme/nord (MIT). It is a dark theme. The light half is ours, from its colours. Some shades are changed so they are easy to read. */
export const nord: Palette = {
  light: {
    background: '#D8DEE9',
    ribbon: '#ECEFF4',
    elapsed: '#CCD2DD',
    tick: '#AAB4C5',
    chip: '#D8DEE9',
    raised: '#ECEFF4',
    ink: '#2E3440',
    muted: '#4C566A',
    now: '#954C53',
    onNow: '#ECEFF4',
  },
  dark: {
    background: '#2E3440',
    ribbon: '#3B4252',
    elapsed: '#343A48',
    tick: '#4C566A',
    chip: '#4C566A',
    raised: '#4C566A',
    ink: '#ECEFF4',
    muted: '#D8DEE9',
    now: '#E7C3B7',
    onNow: '#2E3440',
  },
  blocks: {
    marigold: '#EBCB8B',
    coral: '#D28C76',
    sky: '#81A1C1',
    moss: '#A3BE8C',
    rose: '#B690AF',
    lagoon: '#8FBCBB',
  },
  blockInk: '#2E3440',
};
