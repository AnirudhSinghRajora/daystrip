import { useDeferredValue } from 'react';
import type { TaskStore } from '../../data';
import type { Everything } from '../../domain/everything';
import { strings } from '../../strings';
import { BackupSheet } from '../backup/BackupSheet';
import { CalendarSheet } from '../calendar/CalendarSheet';
import type { CalendarAccess } from '../calendar/useCalendar';
import { RemindersSheet } from '../reminders/RemindersSheet';
import type { Reminders } from '../reminders/useReminders';
import { useTheme } from '../theme';
import type { Commit } from '../useTasks';
import { MainPage, type SettingsPanel, type Subpage } from './MainPage';
import { Page } from './Page';
import { ThemePage } from './ThemePage';
import { VibrationPage } from './VibrationPage';

export type SettingsPlace = 'main' | Subpage;

interface Props {
  /** The page on screen, or null when the settings are closed. */
  place: SettingsPlace | null;
  /** Which panel is up. It can also be one that isn't in here, or open over the day. */
  panel: string | null;
  store: TaskStore;
  reminders: Reminders;
  calendar: CalendarAccess;
  bottomInset: number;
  commit: Commit;
  onOpen: (panel: SettingsPanel) => () => void;
  onGo: (page: Subpage) => () => void;
  onRestored: (everything: Everything) => void;
  onClosePanel: () => void;
  onBack: () => void;
}

/** Everything behind the settings button, and the panels it leads to. */
export function SettingsScreen(props: Props) {
  const { place, panel, store, reminders, calendar, commit, onRestored, onBack } = props;
  const { onOpen, onGo, bottomInset, onClosePanel } = props;
  const theme = useTheme();
  // While another page covers the main one, that page goes first.
  const later = useDeferredValue(theme);
  const mainTheme = place === 'main' ? theme : later;
  const shared = { theme, bottomInset, onClose: onClosePanel };
  return (
    <>
      <Page
        open={place !== null}
        covered={place !== 'main' || panel !== null}
        title={strings.settings.title}
        theme={mainTheme}
        onBack={onBack}
      >
        <MainPage
          theme={mainTheme}
          reminders={reminders.status}
          calendar={calendar}
          onOpen={onOpen}
          onGo={onGo}
        />
      </Page>
      <Page
        open={place === 'theme'}
        title={strings.settings.theme.title}
        theme={theme}
        onBack={onBack}
      >
        <ThemePage theme={theme} />
      </Page>
      <Page
        open={place === 'vibration'}
        title={strings.settings.vibration.title}
        theme={theme}
        onBack={onBack}
      >
        <VibrationPage theme={theme} />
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
