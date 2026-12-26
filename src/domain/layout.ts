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
  /** Columns it fills. More than one when nothing beside it is in the way. */
  span: number;
}

const overlaps = (a: Span, b: Span) =>
  a.start < b.start + b.duration && b.start < a.start + a.duration;

/**
 * Places overlapping tasks side by side. Tasks that only touch (one ends as the
 * next starts) don't overlap. Columns are equally wide within a connected group,
 * and a task widens to the right into columns that are free for its whole length.
 */
export function assignLanes(spans: readonly Span[]): Map<string, Lane> {
  const sorted = [...spans].sort(
    (a, b) => a.start - b.start || b.duration - a.duration || (a.id < b.id ? -1 : 1),
  );
  const result = new Map<string, Lane>();
  let group: Array<{ span: Span; lane: number }> = [];
  let laneEnds: number[] = [];

  const closeGroup = () => {
    for (const item of group) {
      const blocked = group
        .filter((other) => other.lane > item.lane && overlaps(other.span, item.span))
        .map((other) => other.lane);
      const span = Math.min(laneEnds.length, ...blocked) - item.lane;
      result.set(item.span.id, { lane: item.lane, lanes: laneEnds.length, span });
    }
    group = [];
    laneEnds = [];
  };

  for (const span of sorted) {
    if (laneEnds.every((end) => end <= span.start)) closeGroup();
    const free = laneEnds.findIndex((end) => end <= span.start);
    const lane = free === -1 ? laneEnds.length : free;
    laneEnds[lane] = span.start + span.duration;
    group.push({ span, lane });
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
