export interface Span {
  id: string;
  start: number;
  duration: number;
}

export interface Lane {
  /** Zero-based column. */
  lane: number;
  /** Number of columns shared by this group of overlapping spans. */
  lanes: number;
}

/**
 * Places overlapping tasks side by side. Tasks that only touch (one ends as the
 * next starts) don't overlap. Every task in a connected group gets equal width.
 */
export function assignLanes(spans: readonly Span[]): Map<string, Lane> {
  const sorted = [...spans].sort(
    (a, b) => a.start - b.start || b.duration - a.duration || (a.id < b.id ? -1 : 1),
  );
  const result = new Map<string, Lane>();
  let group: Array<{ id: string; lane: number }> = [];
  let laneEnds: number[] = [];

  const closeGroup = () => {
    for (const item of group) result.set(item.id, { lane: item.lane, lanes: laneEnds.length });
    group = [];
    laneEnds = [];
  };

  for (const span of sorted) {
    if (laneEnds.every((end) => end <= span.start)) closeGroup();
    const free = laneEnds.findIndex((end) => end <= span.start);
    const lane = free === -1 ? laneEnds.length : free;
    laneEnds[lane] = span.start + span.duration;
    group.push({ id: span.id, lane });
  }
  closeGroup();
  return result;
}

/** Minutes covered by unfinished tasks from `now` on. Overlaps count once. */
export function minutesAhead(spans: readonly (Span & { done: boolean })[], now: number): number {
  const open = spans
    .filter((s) => !s.done)
    .map((s) => [Math.max(s.start, now), s.start + s.duration] as const)
    .filter(([from, to]) => to > from)
    .sort((a, b) => a[0] - b[0]);
  let total = 0;
  let covered = -1;
  for (const [from, to] of open) {
    if (to <= covered) continue;
    total += to - Math.max(from, covered);
    covered = to;
  }
  return total;
}
