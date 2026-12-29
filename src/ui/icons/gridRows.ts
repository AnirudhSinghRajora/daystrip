import { ICON_GROUPS, type IconGroup, type TaskIcon } from '../../domain/icons';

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
