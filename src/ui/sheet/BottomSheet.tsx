import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { strings } from '../../strings';
import { space, type Theme } from '../theme';
import type { useSheetMotion } from './useSheetMotion';

interface Props {
  open: boolean;
  motion: ReturnType<typeof useSheetMotion>;
  theme: Theme;
  onClose: () => void;
  children: ReactNode;
}

/** A panel that slides up over the day. Tapping outside closes it. */
export function BottomSheet({ open, motion, theme, onClose, children }: Props) {
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents={open ? 'auto' : 'none'}
      accessibilityViewIsModal={open}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? 'yes' : 'no-hide-descendants'}
    >
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, motion.backdrop]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={strings.close}
        />
      </Animated.View>
      <Animated.View
        onLayout={motion.onLayout}
        style={[styles.sheet, { backgroundColor: theme.ribbon }, motion.sheet]}
      >
        {children}
        <View style={[styles.below, { backgroundColor: theme.ribbon }]} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: '#04100B' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 18,
    paddingHorizontal: space.m,
    gap: 14,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  // Fills the gap under the sheet while the keyboard is still on its way.
  below: { position: 'absolute', left: 0, right: 0, bottom: -600, height: 600 },
});
