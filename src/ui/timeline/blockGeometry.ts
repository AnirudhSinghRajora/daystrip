import type { Times } from '../../domain/adjust';
import type { Lane } from '../../domain/layout';
import { blockShape } from './blockShape';
import type { Metrics } from './useMetrics';

const LANE_GAP = 4;
export const MIN_HEIGHT = 22;

/** Where a block sits across the ribbon. */
export function blockBox(lane: Lane, metrics: Metrics) {
  const column = metrics.track / lane.lanes;
  const reachesEdge = lane.lane + lane.span === lane.lanes;
  return {
    left: metrics.gutter + metrics.inset + lane.lane * column,
    width: column * lane.span - (reachesEdge ? 0 : LANE_GAP),
  };
}

/** Everything about a block's look that follows from its size. */
export function blockGeometry(times: Times, width: number, metrics: Metrics) {
  const height = Math.max(times.duration * metrics.perMinute, MIN_HEIGHT) - 2;
  const shape = blockShape(width / metrics.scale, height / metrics.scale);
  return {
    height,
    shape,
    radius: Math.min(14, height / 2.4),
    ringSize: (shape.smallRing ? 16 : 24) * metrics.scale,
  };
}
