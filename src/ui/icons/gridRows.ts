import { ICON_GROUPS, type IconGroup, type TaskIcon } from '../../domain/icons.ts';

export type Section = 'recent' | IconGroup;

export type GridRow =
  | { kind: 'title'; section: Section }
  | { kind: 'icons'; section: Section; icons: readonly TaskIcon[] };

export const GROUPS = Object.keys(ICON_GROUPS) as IconGroup[];

/** Fixed, so the list can jump anywhere without drawing what is in between. */
export const ROW_HEIGHT = { title: 38, icons: 52 };

const chunk = (section: Section, icons: readonly TaskIcon[], columns: number): GridRow[] =>
  Array.from({ length: Math.ceil(icons.length / columns) }, (_, row) => ({
    kind: 'icons',
    section,
    icons: icons.slice(row * columns, (row + 1) * columns),
  }));

/** Every group under its title, with the ones chosen before on top. */
export function gridRows(recent: readonly TaskIcon[], columns: number): GridRow[] {
  const sections: Array<[Section, readonly TaskIcon[]]> = [
    ['recent', recent],
    ...GROUPS.map((group): [Section, readonly TaskIcon[]] => [group, ICON_GROUPS[group]]),
  ];
  return sections.flatMap(([section, icons]) =>
    icons.length > 0 ? [{ kind: 'title', section }, ...chunk(section, icons, columns)] : [],
  );
}

/** What a search found, without titles. */
export const foundRows = (icons: readonly TaskIcon[], columns: number) =>
  chunk('recent', icons, columns);

/** How far down each row begins. */
export function rowOffsets(rows: readonly GridRow[]): number[] {
  let next = 0;
  return rows.map(({ kind }) => {
    const offset = next;
    next += ROW_HEIGHT[kind];
    return offset;
  });
}

/** Where the list is. `end` is as far down as it can go. */
interface Scroll {
  y: number;
  end: number;
}

/**
 * The group to mark. The last ones can be too short to reach the top, so the end of the list
 * counts as the last group, and one that was just tapped counts until the list moves on.
 */
export function sectionAt(
  rows: readonly GridRow[],
  offsets: readonly number[],
  { y, end }: Scroll,
  tapped: Section | null,
): Section | undefined {
  const start = offsets[rows.findIndex(({ section }) => section === tapped)];
  if (tapped && start !== undefined && Math.abs(Math.min(start, end) - y) < 1) return tapped;
  if (end > 0 && y >= end - 1) return rows.at(-1)?.section;
  // A row counts until half of it is gone.
  const top = rows.findIndex(({ kind }, at) => (offsets[at] ?? 0) + ROW_HEIGHT[kind] / 2 > y);
  return rows[Math.max(top, 0)]?.section;
}
