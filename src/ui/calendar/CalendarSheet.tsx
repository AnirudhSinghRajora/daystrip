import Check from 'lucide-react-native/icons/check';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { nativeCalendar, type PhoneCalendar } from '../../../modules/calendar';
import { strings } from '../../strings';
import { tick } from '../haptics';
import { BottomSheet } from '../sheet/BottomSheet';
import { SheetButton } from '../sheet/SheetButton';
import { useSheetMotion } from '../sheet/useSheetMotion';
import { type Theme, type } from '../theme';
import type { CalendarAccess } from './useCalendar';

const text = strings.calendar;

interface Props {
  open: boolean;
  calendar: CalendarAccess;
  theme: Theme;
  bottomInset: number;
  onClose: () => void;
}

/** Says what reading the calendar means before asking, then lets people choose which to show. */
export function CalendarSheet({ open, calendar, theme, bottomInset, onClose }: Props) {
  const motion = useSheetMotion(open, false, bottomInset);
  const { allowed, refused, calendars, ask, show } = calendar;
  const say = (words: string) => (
    <Text
      accessibilityLiveRegion="polite"
      maxFontSizeMultiplier={1.4}
      style={[type.body, { color: theme.muted }]}
    >
      {words}
    </Text>
  );
  return (
    <BottomSheet open={open} motion={motion} theme={theme} onClose={onClose}>
      <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={1.4}
        style={[type.input, { color: theme.ink }]}
      >
        {text.title}
      </Text>
      {!allowed && (
        <>
          {say(refused ? text.refused : text.about)}
          {refused ? (
            <SheetButton
              label={text.openSettings}
              theme={theme}
              primary
              onPress={() => nativeCalendar?.openAppSettings()}
            />
          ) : (
            <SheetButton label={text.allow} theme={theme} primary onPress={ask} />
          )}
        </>
      )}
      {allowed && say(calendars.length > 0 ? text.choose : text.none)}
      {allowed && calendars.length > 0 && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.list}>
          {calendars.map((item) => (
            <CalendarRow
              key={item.id}
              item={item}
              theme={theme}
              onPress={() => {
                tick();
                show(item.id, !item.shown);
              }}
            />
          ))}
        </ScrollView>
      )}
    </BottomSheet>
  );
}

interface RowProps {
  item: PhoneCalendar;
  theme: Theme;
  onPress: () => void;
}

function CalendarRow({ item, theme, onPress }: RowProps) {
  const { name, account, color, shown } = item;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: shown }}
      style={[styles.row, { backgroundColor: theme.chip }]}
    >
      <View style={[styles.stripe, { backgroundColor: color, opacity: shown ? 1 : 0.4 }]} />
      <View style={styles.names}>
        <Text
          numberOfLines={2}
          maxFontSizeMultiplier={1.4}
          style={[type.block, { color: shown ? theme.ink : theme.muted }]}
        >
          {name || account}
        </Text>
        {name !== account && (
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.4}
            style={[type.small, { color: theme.muted }]}
          >
            {account}
          </Text>
        )}
      </View>
      <View
        style={[
          styles.box,
          { borderColor: shown ? theme.ink : theme.muted },
          shown && { backgroundColor: theme.ink },
        ]}
      >
        {shown && <Check size={16} color={theme.ribbon} strokeWidth={3.2} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Gives way before the sheet grows past the top of the screen.
  scroll: { flexShrink: 1 },
  list: { gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    paddingRight: 16,
    borderRadius: 15,
    overflow: 'hidden',
  },
  stripe: { width: 6, alignSelf: 'stretch' },
  names: { flex: 1, paddingHorizontal: 14, paddingVertical: 10, gap: 2 },
  box: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
