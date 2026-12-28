import { useMemo } from 'react';
import type { Span } from '../../domain/layout';
import type { Task } from '../../domain/task';
import type { Theme } from '../theme';
import { type Lifted, LiftedBlock } from '../timeline/LiftedBlock';
import { useLanes } from '../timeline/useLanes';
import type { Metrics } from '../timeline/useMetrics';
import type { TimeFormat } from '../useTimeFormat';

interface Props {
  task: Task;
  /** What is already on the day, to show it beside anything it overlaps. */
  others: readonly Span[];
  lifted: Lifted;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
}

/** A task on its way from the inbox to the day. */
export function CarriedTask({ task, others, ...rest }: Props) {
  const lane = useLanes(useMemo(() => [...others, task], [others, task])).get(task.id);
  if (!lane) return null;
  return <LiftedBlock task={task} lane={lane} grip="whole" {...rest} />;
}
