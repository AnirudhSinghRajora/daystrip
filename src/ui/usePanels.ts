import { useCallback, useState } from 'react';
import { tick } from './haptics';
import type { SettingsPanel } from './settings/MainPage';
import type { SettingsPlace } from './settings/SettingsScreen';

export type Panel = 'inbox' | SettingsPanel;

/** Which panel and which page of the settings are open. A panel lies on top of a page. */
export function usePanels() {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [place, setPlace] = useState<SettingsPlace | null>(null);
  const closePanel = useCallback(() => setPanel(null), []);
  /** From a page to the main one, and from there to the day. */
  const leavePlace = useCallback(
    () => setPlace((current) => (current === 'main' ? null : 'main')),
    [],
  );
  return {
    panel,
    place,
    showInbox: useCallback(() => setPanel('inbox'), []),
    closePanel,
    leavePlace,
    closeAll: useCallback(() => {
      setPanel(null);
      setPlace(null);
    }, []),
    /** What the back button does. Returns whether there was anything to close. */
    closeTop: useCallback(() => {
      if (panel) closePanel();
      else if (place) leavePlace();
      return !!(panel || place);
    }, [panel, place, closePanel, leavePlace]),
    openPanel: (next: Panel) => () => {
      tick();
      setPanel(next);
    },
    openPlace: (next: SettingsPlace) => () => {
      tick();
      setPlace(next);
    },
  };
}
