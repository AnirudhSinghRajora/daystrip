import { type RefObject, useCallback, useEffect } from 'react';
import { AppState } from 'react-native';
import { nativeWidget } from '../../../modules/widget';
import { applyWidgetActions, type TaskStore, type WidgetAction } from '../../data';
import { toLocalDate } from '../../domain/day';
import { onSettings } from '../settings/useSettings';
import { widgetPlan } from './widgetPlan';

/** Saves what was done on the widgets since the app last looked. Returns what that was. */
export function saveWidgetActions(store: TaskStore): WidgetAction[] {
  const actions: WidgetAction[] = JSON.parse(nativeWidget?.pending() ?? '[]');
  applyWidgetActions(store, actions);
  return actions;
}

/**
 * Hands the coming days to the home screen widgets, and saves what is done on them. Returns
 * how to hand over after a change. `onActions` runs when the widgets changed something.
 */
export function useWidget(store: TaskStore, onActions: RefObject<() => void>) {
  const sync = useCallback(() => {
    if (!nativeWidget) return;
    try {
      const handled = saveWidgetActions(store).map(({ key }) => key);
      const plan = widgetPlan(store, toLocalDate(new Date()));
      nativeWidget.set(JSON.stringify(plan), handled).catch(console.error);
      if (handled.length > 0) onActions.current();
    } catch (error) {
      // They stay with the widgets, and are tried again next time.
      console.error(error);
    }
  }, [store, onActions]);

  // The date can change while the app is away. A widget can be used, and a theme chosen, while
  // it is open.
  useEffect(() => {
    sync();
    const active = AppState.addEventListener('change', (state) => {
      if (state === 'active') sync();
    });
    // Later, so a new theme shows in the app without waiting for this.
    const settings = onSettings(() => requestIdleCallback(sync));
    const action = nativeWidget?.addListener('onAction', sync);
    return () => {
      active.remove();
      settings();
      action?.remove();
    };
  }, [sync]);

  return sync;
}
