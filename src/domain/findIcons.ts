import { TASK_ICONS, type TaskIcon } from './icons.ts';

/** Without capitals or accents, so "creme" finds "Crème". */
const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const wordsOf = (text: string): readonly string[] =>
  plain(text).match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];

/** What an icon shows, from its words: the part before the first comma. */
export const iconName = (words: string) => words.split(', ', 1)[0] ?? words;

/**
 * Icons where every word that was typed starts one of theirs. Those that show it come before
 * those that only have to do with it.
 */
export function findIcons(query: string, words: Record<TaskIcon, string>): TaskIcon[] {
  const typed = wordsOf(query);
  if (typed.length === 0) return [];
  const found = TASK_ICONS.flatMap((icon) => {
    const name = wordsOf(iconName(words[icon]));
    const all = wordsOf(words[icon]);
    const starts = (list: readonly string[]) =>
      typed.every((part) => list.some((word) => word.startsWith(part)));
    if (!starts(all)) return [];
    const exact = typed.every((part) => all.includes(part));
    return [{ icon, rank: (starts(name) ? 0 : 2) + (exact ? 0 : 1) }];
  });
  return found.sort((a, b) => a.rank - b.rank).map(({ icon }) => icon);
}
