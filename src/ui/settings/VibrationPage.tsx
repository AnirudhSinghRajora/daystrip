import { StyleSheet, Text } from 'react-native';
import { nativeReminders } from '../../../modules/reminders';
import { VIBRATION_KEYS, type VibrationKey } from '../../domain/settings';
import { strings } from '../../strings';
import { celebrate, lift, settle, step, tick } from '../haptics';
import { space, type Theme, type } from '../theme';
import { Group, LinkRow, SwitchRow } from './rows';
import { changeSettings, useSettings } from './useSettings';

const text = strings.settings.vibration;

const feel: Record<VibrationKey, () => void> = {
  vibrateLift: lift,
  vibrateStep: step,
  vibrateSettle: settle,
  vibrateDone: celebrate,
  vibrateTap: tick,
};

/** Every moment the app vibrates. Turning one on plays it, so nobody has to guess. */
export function VibrationPage({ theme }: { theme: Theme }) {
  const settings = useSettings();
  const { vibrate } = settings;
  return (
    <>
      <Group theme={theme}>
        <SwitchRow
          {...text.all}
          on={vibrate}
          theme={theme}
          onChange={(on) => {
            changeSettings({ vibrate: on });
            tick();
          }}
        />
      </Group>
      <Group title={text.when} theme={theme}>
        {VIBRATION_KEYS.map((key) => (
          <SwitchRow
            key={key}
            {...text[key]}
            on={vibrate && settings[key]}
            disabled={!vibrate}
            theme={theme}
            onChange={(on) => {
              changeSettings({ [key]: on });
              if (on) feel[key]();
            }}
          />
        ))}
      </Group>
      {nativeReminders && (
        <Group title={text.elsewhere} theme={theme}>
          <LinkRow
            {...text.reminders}
            outside
            theme={theme}
            onPress={() => nativeReminders?.openAppSettings()}
          />
        </Group>
      )}
      <Text maxFontSizeMultiplier={1.6} style={[type.small, styles.note, { color: theme.muted }]}>
        {text.focus}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  note: { marginTop: 14, marginHorizontal: space.m * 2, textAlign: 'center' },
});
