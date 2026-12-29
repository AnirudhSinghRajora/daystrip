import BellOff from 'lucide-react-native/icons/bell-off';
import BellRing from 'lucide-react-native/icons/bell-ring';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { nativeReminders, type ReminderStatus } from '../../../modules/reminders';
import { strings } from '../../strings';
import { tick } from '../haptics';
import { BottomSheet } from '../sheet/BottomSheet';
import { SheetButton } from '../sheet/SheetButton';
import { useSheetMotion } from '../sheet/useSheetMotion';
import { type Theme, type } from '../theme';
import { ReminderLooks } from './ReminderLooks';

const text = strings.reminders;
/** Long enough to lock the phone, which is when reminders are most likely to be held back. */
const TEST_SECONDS = 10;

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
          <SheetButton label={text.allow} theme={theme} primary onPress={onAllow} />
        </>
      )}
      {status.allowed && <ReminderLooks theme={theme} />}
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
      {status.allowed && (!status.exact || !status.unrestricted) && (
        <>
          {!status.exact && note(text.late)}
          {!status.unrestricted && note(text.background)}
          <SheetButton
            label={text.openSettings}
            theme={theme}
            onPress={() => nativeReminders?.openAppSettings()}
          />
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  test: { minHeight: 54, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
