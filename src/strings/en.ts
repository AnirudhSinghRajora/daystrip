/** English is the source language. Copy this file to add another one. */
export const en = {
  duration: (hours: number, minutes: number) =>
    [hours > 0 && `${hours}h`, (minutes > 0 || hours === 0) && `${minutes}m`]
      .filter(Boolean)
      .join(' '),
  plannedAhead: (duration: string) => `${duration} planned ahead`,
  nothingAhead: 'Nothing left to do today',
  timeRange: (from: string, to: string) => `${from} – ${to}`,
  now: (time: string) => `Now, ${time}`,
  taskSummary: (title: string, range: string, duration: string) =>
    `${title}, ${range}, ${duration}`,
};

export type Strings = typeof en;
