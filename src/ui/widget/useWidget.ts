import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';
import { nativeWidget } from '../../../modules/widget';
import type { TaskStore } from '../../data';
import { toLocalDate } from '../../domain/day';
import type { TimeFormat } from '../useTimeFormat';
import { widgetPlan } from './widgetPlan';

/** Hands the coming days to the home screen widget. Returns how to do so after a change. */
export function useWidget(store: TaskStore, format: TimeFormat) {
  const sync = useCallback(() => {
    if (!nativeWidget) return;
    const plan = widgetPlan(store, format, toLocalDate(new Date()));
    nativeWidget.set(JSON.stringify(plan)).catch(console.error);
  }, [store, format]);

  // The date and the clock format can both change while the app is away.
  useEffect(() => {
    sync();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') sync();
    });
    return () => subscription.remove();
  }, [sync]);

  return sync;
}
