import type { TaskStore } from '../data';
import type { Everything } from '../domain/everything';
import { BackupSheet } from './backup/BackupSheet';
import { CalendarSheet } from './calendar/CalendarSheet';
import type { CalendarAccess } from './calendar/useCalendar';
import { MainMenu } from './MainMenu';
import type { Theme } from './theme';
import type { Commit } from './useTasks';

export type MenuPanel = 'menu' | 'calendar' | 'backup';

interface Props {
  /** Which panel is up. It can also be one that isn't in here. */
  panel: string | null;
  store: TaskStore;
  calendar: CalendarAccess;
  theme: Theme;
  bottomInset: number;
  commit: Commit;
  onOpen: (panel: MenuPanel) => () => void;
  onRestored: (everything: Everything) => void;
  onClose: () => void;
}

/** The menu and everything it leads to. */
export function MenuPanels(props: Props) {
  const { panel, store, calendar, commit, onOpen, onRestored, ...shared } = props;
  return (
    <>
      <MainMenu
        open={panel === 'menu'}
        calendar={calendar}
        onCalendar={onOpen('calendar')}
        onBackup={onOpen('backup')}
        {...shared}
      />
      <CalendarSheet open={panel === 'calendar'} calendar={calendar} {...shared} />
      <BackupSheet
        open={panel === 'backup'}
        store={store}
        commit={commit}
        onRestored={onRestored}
        {...shared}
      />
    </>
  );
}
