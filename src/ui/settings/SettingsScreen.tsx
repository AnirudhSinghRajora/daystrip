import type { TaskStore } from '../../data';
import type { Everything } from '../../domain/everything';
import { strings } from '../../strings';
import { BackupSheet } from '../backup/BackupSheet';
import { CalendarSheet } from '../calendar/CalendarSheet';
import type { CalendarAccess } from '../calendar/useCalendar';
import { RemindersSheet } from '../reminders/RemindersSheet';
import type { Reminders } from '../reminders/useReminders';
import type { Theme } from '../theme';
import type { Commit } from '../useTasks';
import { MainPage, type SettingsPanel } from './MainPage';
import { Page } from './Page';

interface Props {
  open: boolean;
  /** Which panel is up. It can also be one that isn't in here, or open over the day. */
  panel: string | null;
  store: TaskStore;
  reminders: Reminders;
  calendar: CalendarAccess;
  theme: Theme;
  bottomInset: number;
  commit: Commit;
  onOpen: (panel: SettingsPanel) => () => void;
  onRestored: (everything: Everything) => void;
  onClosePanel: () => void;
  onBack: () => void;
}

/** Everything behind the settings button, and the panels it leads to. */
export function SettingsScreen(props: Props) {
  const { open, panel, store, reminders, calendar, commit, onOpen, onRestored, onBack } = props;
  const { theme, bottomInset, onClosePanel } = props;
  const shared = { theme, bottomInset, onClose: onClosePanel };
  return (
    <>
      <Page open={open} title={strings.settings.title} theme={theme} onBack={onBack}>
        <MainPage theme={theme} reminders={reminders.status} calendar={calendar} onOpen={onOpen} />
      </Page>
      {reminders.status && (
        <RemindersSheet
          open={panel === 'reminders'}
          status={reminders.status}
          onAllow={() => reminders.ask(true)}
          onTest={reminders.sendTest}
          {...shared}
        />
      )}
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
