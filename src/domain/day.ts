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

/** Real time left until the next day starts. Not always what the clock suggests. */
export function msUntilTomorrow(now: Date): number {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return tomorrow.getTime() - now.getTime();
}
