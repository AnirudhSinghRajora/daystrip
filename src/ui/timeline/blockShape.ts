export interface BlockShape {
  /** `row` puts everything on one line. `stack` gives the title the full width below. */
  layout: 'row' | 'stack';
  /** It shares its time with others, so there is less room for words. */
  crowded: boolean;
  icon: boolean;
  text: 'normal' | 'small' | 'tiny';
  smallRing: boolean;
  titleLines: number;
  /** Start and end time, on a line below the title. */
  range: boolean;
  /** Where to say how long it takes: beside the ring, or below the title. */
  length: 'beside' | 'below' | null;
}

/** Line heights for each text size. */
export const LINE = { normal: 19, small: 16, tiny: 14 } as const;
const NARROW = 190;
/** Below this, about four tasks at once, everything shrinks to keep words whole. */
const COMPACT = 82;
/** Height taken by the icon and ring above a stacked title. */
export const headerHeight = (smallRing: boolean) => (smallRing ? 25 : 38);
const DETAIL = 17;
const PADDING = 6;

/**
 * Decides what fits in a block. The title matters most, so the icon and times
 * give way first. Sizes are in points at normal text size.
 */
export function blockShape(width: number, height: number): BlockShape {
  if (width >= NARROW) {
    return {
      layout: 'row',
      crowded: false,
      icon: true,
      text: height < 38 ? 'small' : 'normal',
      smallRing: height < 30,
      titleLines: 1,
      range: height >= 58,
      length: width >= 240 ? 'beside' : null,
    };
  }

  const compact = width < COMPACT;
  const text = compact ? 'tiny' : width < 130 || height < 38 ? 'small' : 'normal';
  const line = LINE[text];
  const header = headerHeight(compact);
  if (height < header + line) {
    const titleLines = height >= line * 2 + PADDING ? 2 : 1;
    const smallRing = compact || height < 30;
    return {
      layout: 'row',
      crowded: true,
      icon: width >= 140,
      text,
      smallRing,
      titleLines,
      range: false,
      length: null,
    };
  }

  const beside = width >= 130;
  const below = !beside && !compact && height >= header + line * 2 + DETAIL + PADDING;
  const room = height - header - PADDING - (below ? DETAIL : 0);
  return {
    layout: 'stack',
    crowded: true,
    icon: width >= 50,
    text,
    smallRing: compact,
    titleLines: Math.min(4, Math.max(1, Math.floor(room / line))),
    range: false,
    length: beside ? 'beside' : below ? 'below' : null,
  };
}
