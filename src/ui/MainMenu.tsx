import type { LucideIcon } from 'lucide-react-native';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Save from 'lucide-react-native/icons/save';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { strings } from '../strings';
import { canBackUp } from './backup/useBackup';
import type { CalendarAccess } from './calendar/useCalendar';
import { BottomSheet } from './sheet/BottomSheet';
import { useSheetMotion } from './sheet/useSheetMotion';
import { type Theme, type } from './theme';

interface Props {
  open: boolean;
  calendar: CalendarAccess;
  theme: Theme;
  bottomInset: number;
  onCalendar: () => void;
  onBackup: () => void;
  onClose: () => void;
}

/** What isn't needed every day. */
export function MainMenu(props: Props) {
  const { open, calendar, theme, bottomInset, onCalendar, onBackup, onClose } = props;
  const motion = useSheetMotion(open, false, bottomInset);
  const shown = calendar.calendars.filter((item) => item.shown).length;

  const item = (title: string, detail: string, Icon: LucideIcon, onPress: () => void) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.item,
        { backgroundColor: theme.chip, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <Icon size={22} color={theme.ink} strokeWidth={2.2} />
      <View style={styles.text}>
        <Text maxFontSizeMultiplier={1.6} style={[type.block, { color: theme.ink }]}>
          {title}
        </Text>
        <Text maxFontSizeMultiplier={1.6} style={[type.small, { color: theme.muted }]}>
          {detail}
        </Text>
      </View>
    </Pressable>
  );

  return (
    <BottomSheet open={open} motion={motion} theme={theme} onClose={onClose}>
      {calendar.exists &&
        item(
          strings.calendar.title,
          shown > 0 ? strings.calendar.on(shown) : strings.calendar.off,
          CalendarDays,
          onCalendar,
        )}
      {canBackUp && item(strings.backup.title, strings.backup.summary, Save, onBackup)}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 17,
  },
  text: { flex: 1, gap: 2 },
});
