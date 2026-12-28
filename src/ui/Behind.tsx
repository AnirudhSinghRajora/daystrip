import type { ReactNode } from 'react';
import { type StyleProp, View, type ViewStyle } from 'react-native';

interface Props {
  /** Whether a panel or page lies over it. */
  covered: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/**
 * Keeps screen readers out of what is covered. iOS does this for anything beside an
 * `accessibilityViewIsModal`, but Android ignores that and would read both.
 */
export function Behind({ covered, style, children }: Props) {
  return (
    <View
      // Otherwise it would come and go as a native view, and everything in it with it.
      collapsable={false}
      accessibilityElementsHidden={covered}
      importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
      style={style}
    >
      {children}
    </View>
  );
}
