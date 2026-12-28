import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { type ReactNode, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { strings } from '../../strings';
import { space, type Theme, type } from '../theme';

const ENTER = { duration: 280, easing: Easing.out(Easing.cubic) };
const LEAVE = { duration: 220, easing: Easing.in(Easing.quad) };

interface Props {
  open: boolean;
  /** Whether another page or a panel lies over it. */
  covered?: boolean;
  title: string;
  theme: Theme;
  onBack: () => void;
  children: ReactNode;
}

/** A full screen that slides in over the one before it. */
export function Page({ open, covered = false, title, theme, onBack, children }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const shown = useSharedValue(0);
  // Stays until it has slid away.
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);

  useEffect(() => {
    if (open) shown.value = withTiming(1, ENTER);
    else {
      shown.value = withTiming(0, LEAVE, (finished) => {
        'worklet';
        if (finished) scheduleOnRN(setPresent, false);
      });
    }
  }, [open, shown]);
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - shown.value) * width }],
  }));

  if (!present) return null;
  return (
    <Animated.View
      pointerEvents={open ? 'auto' : 'none'}
      accessibilityViewIsModal={open && !covered}
      importantForAccessibility={open && !covered ? 'yes' : 'no-hide-descendants'}
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: theme.background, paddingTop: insets.top },
        slide,
      ]}
    >
      <View style={styles.header}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={strings.settings.back}
          hitSlop={8}
          style={styles.back}
        >
          <ArrowLeft size={24} color={theme.ink} strokeWidth={2.4} />
        </Pressable>
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={1.4}
          style={[type.title, styles.title, { color: theme.ink }]}
        >
          {title}
        </Text>
      </View>
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + space.m * 2 }}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: space.s },
  back: { width: 48, height: 48, marginLeft: 6, alignItems: 'center', justifyContent: 'center' },
  title: { flexShrink: 1, fontSize: 30 },
});
