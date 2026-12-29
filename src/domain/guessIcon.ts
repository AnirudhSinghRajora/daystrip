import type { TaskIcon } from './icons';

export type IconKeywords = Partial<Record<TaskIcon, readonly string[]>>;

/** Picks an icon from whole words in the title, so adding a task needs no extra step. */
export function guessIcon(title: string, keywords: IconKeywords): TaskIcon {
  const entries = Object.entries(keywords) as Array<[TaskIcon, readonly string[]]>;
  const found = title
    .toLowerCase()
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .flatMap((word) => entries.find(([, words]) => words.includes(word))?.[0] ?? []);
  // The sun only says when, so in "Morning walk" the walk counts.
  return found.find((icon) => icon !== 'sun') ?? found[0] ?? 'circle';
}

/** Someone's own choice, 'auto' to go by the name again, or null if they left it alone. */
export type PickedIcon = TaskIcon | 'auto' | null;

/** The icon for a task that is being added, or changed from what it was before. */
export function iconFor(
  title: string,
  before: { title: string; icon: TaskIcon } | null,
  picked: PickedIcon,
  keywords: IconKeywords,
): TaskIcon {
  if (picked && picked !== 'auto') return picked;
  const guess = guessIcon(title, keywords);
  if (!before || picked === 'auto') return guess;
  // One that doesn't follow from the old name was chosen, so a new name leaves it alone.
  if (before.icon !== guessIcon(before.title, keywords)) return before.icon;
  return guess === 'circle' ? before.icon : guess;
}
