import { useMemo, useRef } from 'react';
import { assignLanes, type Lane, type Span } from '../../domain/layout';

const same = (a: Lane, b: Lane) => a.lane === b.lane && a.lanes === b.lanes && a.span === b.span;

/**
 * Where each task sits beside the ones it overlaps. A task whose place hasn't
 * changed keeps the same object, so a drag redraws only the tasks it affects.
 */
export function useLanes(spans: readonly Span[]): Map<string, Lane> {
  const previous = useRef(new Map<string, Lane>());
  return useMemo(() => {
    const next = assignLanes(spans);
    for (const [id, lane] of next) {
      const before = previous.current.get(id);
      if (before && same(before, lane)) next.set(id, before);
    }
    previous.current = next;
    return next;
  }, [spans]);
}
