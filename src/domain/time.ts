/** Times of day are wall-clock minutes since local midnight, never UTC instants. */
export const DAY_MINUTES = 24 * 60;

export function clamp(value: number, min: number, max: number): number {
  'worklet';
  return Math.min(Math.max(value, min), max);
}

export function minutesSinceMidnight(now: Date): number {
  return now.getHours() * 60 + now.getMinutes();
}

export function msUntilNextMinute(now: Date): number {
  return 60_000 - (now.getSeconds() * 1000 + now.getMilliseconds());
}

export function splitDuration(minutes: number): { hours: number; minutes: number } {
  return { hours: Math.floor(minutes / 60), minutes: minutes % 60 };
}
