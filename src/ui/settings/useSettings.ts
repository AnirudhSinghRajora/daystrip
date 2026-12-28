import { useSyncExternalStore } from 'react';
import { loadSettings, saveSettings } from '../../data';
import type { Settings } from '../../domain/settings';

let settings: Settings | null = null;
const listeners = new Set<() => void>();

/** Runs on every change, without redrawing anything. Returns how to stop. */
export const onSettings = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** For code that isn't a component. A component would miss changes, so it uses the hook. */
export function getSettings(): Settings {
  settings ??= loadSettings();
  return settings;
}

/** Shows everywhere at once, and is saved right away. */
export function changeSettings(changes: Partial<Settings>) {
  settings = { ...getSettings(), ...changes };
  for (const listener of listeners) listener();
  saveSettings(settings);
}

/** One setting. Only redraws when that one changes. */
export const useSetting = <K extends keyof Settings>(key: K): Settings[K] =>
  useSyncExternalStore(onSettings, () => getSettings()[key]);

/** All of them, for the settings page itself. Everything else needs only `useSetting`. */
export const useSettings = () => useSyncExternalStore(onSettings, getSettings);
