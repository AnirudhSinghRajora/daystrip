/** A calendar day on the user's own clock, as YYYY-MM-DD. It has no time zone. */
export type LocalDate = string;

const pad = (value: number, length: number) => String(value).padStart(length, '0');

export function toLocalDate(now: Date): LocalDate {
  return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1, 2)}-${pad(now.getDate(), 2)}`;
}

/**
 * A moment safely inside the given day, for formatting. Noon always exists,
 * but midnight is skipped in places where the clocks change at midnight.
 */
export function noonOf(date: LocalDate): Date {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

export function addDays(date: LocalDate, days: number): LocalDate {
  const noon = noonOf(date);
  noon.setDate(noon.getDate() + days);
  return toLocalDate(noon);
}

/** Whole days from one date to another. Negative when `to` is earlier. */
export function daysBetween(from: LocalDate, to: LocalDate): number {
  // Rounded, because a day is 23 or 25 hours long when the clocks change.
  return Math.round((noonOf(to).getTime() - noonOf(from).getTime()) / 86_400_000);
}
