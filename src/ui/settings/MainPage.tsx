import Bell from 'lucide-react-native/icons/bell';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import PaletteIcon from 'lucide-react-native/icons/palette';
import Save from 'lucide-react-native/icons/save';
import Vibrate from 'lucide-react-native/icons/vibrate';
import { memo, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ReminderStatus } from '../../../modules/reminders';
import { version } from '../../../package.json';
import { DURATIONS } from '../../domain/schedule';
import { CHOICES, DEFAULTS, isDefault, type Settings, VIBRATION_KEYS } from '../../domain/settings';
import { strings } from '../../strings';
import { canBackUp } from '../backup/useBackup';
import type { CalendarAccess } from '../calendar/useCalendar';
import { tick } from '../haptics';
import { RemindOptions } from '../reminders/RemindOptions';
import { OptionRow } from '../sheet/OptionRow';
import { space, type Theme, type } from '../theme';
import { formatDuration } from '../useTimeFormat';
import { Preview } from './Preview';
import { ChoiceRow, Group, LinkRow, SwitchRow } from './rows';
import { changeSettings, useSettings } from './useSettings';

const text = strings.settings;
const SOURCE = 'https://github.com/AnirudhSinghRajora/daystrip';

const change = (changes: Partial<Settings>) => {
  tick();
  changeSettings(changes);
};
const visit = (url: string) => Linking.openURL(url).catch(console.error);

/** A page of its own, behind the main one. */
export type Subpage = 'theme' | 'vibration';
export type SettingsPanel = 'reminders' | 'calendar' | 'backup';

interface Props {
  theme: Theme;
  /** Null where this phone can't have reminders. */
  reminders: ReminderStatus | null;
  calendar: CalendarAccess;
  onOpen: (panel: SettingsPanel) => () => void;
  onGo: (page: Subpage) => () => void;
}

function describeVibration(settings: Settings) {
  const { on, off } = text;
  const count = VIBRATION_KEYS.filter((key) => settings[key]).length;
  if (!settings.vibrate || count === 0) return off;
  return count === VIBRATION_KEYS.length ? on : text.vibration.some(count, VIBRATION_KEYS.length);
}

export const MainPage = memo(function MainPage(props: Props) {
  const { theme, reminders, calendar, onOpen, onGo } = props;
  const settings = useSettings();
  /** What a reset replaced, so it can be taken back. */
  const [replaced, setReplaced] = useState<Settings | null>(null);
  const calendars = calendar.calendars.filter((item) => item.shown).length;

  const onOff = (
    key: 'exactTimes' | 'startTimes' | 'hourLines' | 'doneSound' | 'confetti' | 'keepAwake',
    words: { title: string; detail?: string },
  ) => (
    <SwitchRow
      {...words}
      on={settings[key]}
      theme={theme}
      onChange={(on) => change({ [key]: on })}
    />
  );
  const canReset = !isDefault(settings);

  return (
    <>
      <Preview theme={theme} />
      <Group title={text.look} theme={theme}>
        <LinkRow
          title={text.theme.title}
          detail={text.theme.summary(
            text.theme.names[settings.theme],
            text.theme.modeShort[settings.mode],
          )}
          Icon={PaletteIcon}
          theme={theme}
          onPress={onGo('theme')}
        />
        <LinkRow
          title={text.vibration.title}
          detail={describeVibration(settings)}
          Icon={Vibrate}
          theme={theme}
          onPress={onGo('vibration')}
        />
      </Group>
      <Group title={text.timeline} theme={theme}>
        <ChoiceRow {...text.hourSize} theme={theme}>
          <OptionRow
            options={CHOICES.hourSize}
            selected={settings.hourSize}
            label={(size) => text.sizes[size]}
            theme={theme}
            onSelect={(hourSize) => change({ hourSize })}
          />
        </ChoiceRow>
        {onOff('exactTimes', text.exactTimes)}
        {onOff('startTimes', text.startTimes)}
        {onOff('hourLines', text.hourLines)}
      </Group>
      <Group title={text.newTasks} theme={theme}>
        <ChoiceRow title={text.usualLength} theme={theme}>
          <OptionRow
            options={DURATIONS}
            selected={settings.usualLength}
            label={formatDuration}
            theme={theme}
            onSelect={(usualLength) => change({ usualLength })}
          />
        </ChoiceRow>
        {reminders && (
          <ChoiceRow title={text.usualReminder} theme={theme}>
            <RemindOptions
              remind={settings.usualReminder}
              theme={theme}
              onChange={(usualReminder) => change({ usualReminder })}
            />
          </ChoiceRow>
        )}
      </Group>
      <Group title={text.finishing} theme={theme}>
        {onOff('doneSound', text.doneSound)}
        {onOff('confetti', text.confetti)}
      </Group>
      <Group title={text.focus} theme={theme}>
        {onOff('keepAwake', text.keepAwake)}
        <ChoiceRow {...text.timeUp} theme={theme}>
          <OptionRow
            options={CHOICES.timeUp}
            selected={settings.timeUp}
            label={(choice) => text.timeUpChoices[choice]}
            theme={theme}
            onSelect={(timeUp) => change({ timeUp })}
          />
        </ChoiceRow>
      </Group>
      {(reminders || calendar.exists || canBackUp) && (
        <Group title={text.phone} theme={theme}>
          {reminders && (
            <LinkRow
              title={strings.reminders.open}
              detail={reminders.allowed ? text.on : text.off}
              Icon={Bell}
              theme={theme}
              onPress={onOpen('reminders')}
            />
          )}
          {calendar.exists && (
            <LinkRow
              title={strings.calendar.title}
              detail={calendars > 0 ? strings.calendar.on(calendars) : strings.calendar.off}
              Icon={CalendarDays}
              theme={theme}
              onPress={onOpen('calendar')}
            />
          )}
          {canBackUp && (
            <LinkRow
              title={strings.backup.title}
              detail={strings.backup.summary}
              Icon={Save}
              theme={theme}
              onPress={onOpen('backup')}
            />
          )}
        </Group>
      )}
      <Group title={text.about} theme={theme}>
        <LinkRow {...text.report} outside theme={theme} onPress={() => visit(`${SOURCE}/issues`)} />
        <LinkRow {...text.source} outside theme={theme} onPress={() => visit(SOURCE)} />
        <View style={styles.version}>
          <Text maxFontSizeMultiplier={1.6} style={[type.small, { color: theme.muted }]}>
            {text.version(version)}
          </Text>
        </View>
      </Group>
      {(canReset || replaced) && (
        <Pressable
          onPress={() => {
            change(canReset ? DEFAULTS : (replaced ?? {}));
            setReplaced(canReset ? settings : null);
          }}
          accessibilityRole="button"
          style={({ pressed }) => [styles.reset, pressed && { opacity: 0.6 }]}
        >
          <Text
            accessibilityLiveRegion="polite"
            maxFontSizeMultiplier={1.6}
            style={[type.block, { color: theme.ink }]}
          >
            {canReset ? text.reset : text.undoReset}
          </Text>
        </Pressable>
      )}
      <Text maxFontSizeMultiplier={1.6} style={[type.small, styles.note, { color: theme.muted }]}>
        {text.fromPhone}
      </Text>
    </>
  );
});

const styles = StyleSheet.create({
  version: { paddingHorizontal: 16, paddingVertical: 14 },
  reset: { minHeight: 54, marginTop: 14, alignItems: 'center', justifyContent: 'center' },
  note: { marginTop: 10, marginHorizontal: space.m * 2, textAlign: 'center' },
});
