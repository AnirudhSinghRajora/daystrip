import type { Palette } from './palette.ts';

/** Our own. The logo and the opening screen use the same colours. */
export const daystrip: Palette = {
  light: {
    background: '#E6EBE8',
    ribbon: '#FBFDFC',
    elapsed: '#D3DCD7',
    tick: '#B4C1BA',
    chip: '#E6EBE8',
    raised: '#FFFFFF',
    ink: '#10201A',
    muted: '#54655D',
    now: '#C33412',
    onNow: '#FFFFFF',
  },
  dark: {
    background: '#0C1310',
    ribbon: '#1B2621',
    elapsed: '#131C18',
    tick: '#3C4C44',
    chip: '#2A3831',
    raised: '#2A3831',
    ink: '#EAF2EE',
    muted: '#9AACA3',
    now: '#FF714C',
    onNow: '#10201A',
  },
  blocks: {
    marigold: '#F6BC3B',
    coral: '#FF8E72',
    sky: '#7CC0F5',
    moss: '#8ACB86',
    rose: '#F5A3C4',
    lagoon: '#4FC4B7',
  },
  blockInk: '#10201A',
};
