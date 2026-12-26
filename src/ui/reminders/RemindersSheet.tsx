import BellOff from 'lucide-react-native/icons/bell-off';
import BellRing from 'lucide-react-native/icons/bell-ring';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { nativeReminders, type ReminderStatus } from '../../../modules/reminders';
import { strings } from '../../strings';
import { tick } from '../haptics';
import { BottomSheet } from '../sheet/BottomSheet';
import { useSheetMotion } from '../sheet/useSheetMotion';
import { type Theme, type } from '../theme';

const text = strings.reminders;
/** Long enough to lock the phone, which is when reminders are most likely to be held back. */
const TEST_SECONDS = 10;

const maker = Platform.OS === 'android' ? Platform.constants.Manufacturer.toLowerCase() : '';
/** These need two settings changed before an app may run by itself. */
const isXiaomi = maker === 'xiaomi';
/** Makers known to stop apps in the background, beyond what Android itself does. */
const isStrict = ['oppo', 'vivo', 'realme', 'oneplus', 'huawei', 'honor', 'samsung'].includes(
  maker,
);

interface Props {
  open: boolean;
  status: ReminderStatus;
  theme: Theme;
  bottomInset: number;
  onAllow: () => void;
  onTest: (seconds: number) => void;
  onClose: () => void;
}

/** Says plainly whether reminders will arrive, and how to fix it if not. */
export function RemindersSheet(props: Props) {
  const { open, status, theme, bottomInset, onAllow, onTest, onClose } = props;
  const motion = useSheetMotion(open, false, bottomInset);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (!open) setSent(false);
  }, [open]);

  const HeadingIcon = status.allowed ? BellRing : BellOff;
  const button = (label: string, onPress: () => void) => (
    <Pressable
      key={label}
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: theme.chip, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.4} style={[type.block, { color: theme.ink }]}>
        {label}
      </Text>
    </Pressable>
  );
  const note = (message: string) => (
    <Text maxFontSizeMultiplier={1.4} style={[type.body, { color: theme.muted }]}>
      {message}
    </Text>
  );

  return (
    <BottomSheet open={open} motion={motion} theme={theme} onClose={onClose}>
      <View style={styles.heading}>
        <HeadingIcon size={24} color={theme.ink} strokeWidth={2.4} />
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={1.4}
          style={[type.input, { color: theme.ink }]}
        >
          {status.allowed ? text.on : text.blocked.title}
        </Text>
      </View>
      {!status.allowed && (
        <>
          {note(text.blocked.body)}
          {button(text.allow, onAllow)}
        </>
      )}
      {status.allowed && !status.exact && (
        <>
          {note(text.late)}
          {button(text.openSettings, () => nativeReminders?.openAppSettings())}
        </>
      )}
      {isXiaomi && (
        <>
          {note(text.xiaomi)}
          <View style={styles.row}>
            {button(text.autostart, () => nativeReminders?.openAutostartSettings())}
            {button(text.battery, () => nativeReminders?.openAppSettings())}
          </View>
        </>
      )}
      {isStrict && !status.unrestricted && (
        <>
          {note(text.strict)}
          {button(text.openSettings, () => nativeReminders?.openAppSettings())}
        </>
      )}
      <Pressable
        disabled={!status.allowed}
        onPress={() => {
          tick();
          setSent(true);
          onTest(TEST_SECONDS);
        }}
        accessibilityRole="button"
        accessibilityState={{ disabled: !status.allowed }}
        style={[styles.test, { backgroundColor: status.allowed ? theme.now : theme.chip }]}
      >
        <Text
          accessibilityLiveRegion="polite"
          maxFontSizeMultiplier={1.4}
          style={[type.block, { color: status.allowed ? theme.onNow : theme.muted }]}
        >
          {sent ? text.testSent(TEST_SECONDS) : text.sendTest}
        </Text>
      </Pressable>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: {
    flexGrow: 1,
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  test: { minHeight: 54, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
