import { StyleSheet, Text, View } from 'react-native';
import { strings } from '../../strings';
import { type Theme, type } from '../theme';
import type { TimeFormat } from '../useTimeFormat';
import { MAX_TEXT_SCALE, type Metrics } from './useMetrics';

const HEIGHT = 32;
const INDENT = 5;

interface Props {
  now: number;
  /** Leaves only the line, when a task's own time needs the space. */
  bare: boolean;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
}

export function NowLine({ now, bare, metrics, format, theme }: Props) {
  return (
    <View
      pointerEvents="none"
      accessible
      accessibilityLabel={strings.now(format.time(now))}
      style={[styles.row, { top: now * metrics.perMinute - HEIGHT / 2, right: metrics.margin }]}
    >
      <View
        style={[
          styles.pill,
          { width: metrics.gutter - INDENT, backgroundColor: theme.now, opacity: bare ? 0 : 1 },
        ]}
      >
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={MAX_TEXT_SCALE}
          style={[type.label, { color: theme.onNow }]}
        >
          {format.bare(now)}
        </Text>
      </View>
      <View style={[styles.line, { backgroundColor: theme.now }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    left: INDENT,
    height: HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pill: { alignItems: 'center', borderRadius: 12, paddingVertical: 3 },
  line: { flex: 1, height: 2.5, borderTopRightRadius: 2, borderBottomRightRadius: 2 },
});
