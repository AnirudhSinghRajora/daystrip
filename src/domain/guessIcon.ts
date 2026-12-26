import type { TaskIcon } from './task';

export type IconKeywords = Partial<Record<TaskIcon, readonly string[]>>;

/** Picks an icon from whole words in the title, so adding a task needs no extra step. */
export function guessIcon(title: string, keywords: IconKeywords): TaskIcon {
  const entries = Object.entries(keywords) as Array<[TaskIcon, readonly string[]]>;
  for (const word of title.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u)) {
    const match = entries.find(([, words]) => words.includes(word));
    if (match) return match[0];
  }
  return 'circle';
}
