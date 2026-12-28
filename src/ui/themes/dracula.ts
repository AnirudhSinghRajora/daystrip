import type { Palette } from './palette.ts';

/** Dracula, with Alucard for the light half: https://github.com/dracula/dracula-theme (MIT). Some shades are changed so they are easy to read. */
export const dracula: Palette = {
  light: {
    background: '#ECE8D6',
    ribbon: '#FFFBEB',
    elapsed: '#DEDAC9',
    tick: '#B9B8AC',
    chip: '#ECE8D6',
    raised: '#FFFBEB',
    ink: '#1F1F1F',
    muted: '#6C664B',
    now: '#A3144D',
    onNow: '#FFFBEB',
  },
  dark: {
    background: '#21222C',
    ribbon: '#282A36',
    elapsed: '#242630',
    tick: '#44475A',
    chip: '#44475A',
    raised: '#44475A',
    ink: '#F8F8F2',
    muted: '#ADB6D0',
    now: '#FF94D1',
    onNow: '#282A36',
  },
  blocks: {
    marigold: '#F1FA8C',
    coral: '#FFB86C',
    sky: '#8BE9FD',
    moss: '#50FA7B',
    rose: '#FF79C6',
    lagoon: '#BD93F9',
  },
  blockInk: '#282A36',
};
