import type { Palette } from './palette.ts';

/** Black, white and strong lines, for eyes or screens that need them. */
export const contrast: Palette = {
  light: {
    background: '#E4E4E4',
    ribbon: '#FFFFFF',
    elapsed: '#D0D0D0',
    tick: '#767676',
    chip: '#E4E4E4',
    raised: '#FFFFFF',
    ink: '#000000',
    muted: '#333333',
    now: '#B00020',
    onNow: '#FFFFFF',
  },
  dark: {
    background: '#000000',
    ribbon: '#0D0D0D',
    elapsed: '#060606',
    tick: '#8C8C8C',
    chip: '#2B2B2B',
    raised: '#2B2B2B',
    ink: '#FFFFFF',
    muted: '#D6D6D6',
    now: '#FFB000',
    onNow: '#000000',
  },
  blocks: {
    marigold: '#FFD23F',
    coral: '#FF9A7A',
    sky: '#8FD0FF',
    moss: '#9BE58F',
    rose: '#FFB3D6',
    lagoon: '#5FE0D0',
  },
  blockInk: '#000000',
};
