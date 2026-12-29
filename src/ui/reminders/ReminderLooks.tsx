import { StyleSheet, Text, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { CHOICES, type Settings } from '../../domain/settings';
import { strings } from '../../strings';
import { tick } from '../haptics';
import { TaskIcon } from '../icons/TaskIcon';
import { changeSettings, useSetting } from '../settings/useSettings';
import { OptionRow } from '../sheet/OptionRow';
import { type Theme, type } from '../theme';
import { useTimeFormat } from '../useTimeFormat';

const text = strings.reminders;
const MAX_TEXT_SCALE = 1.4;
const TITLE = strings.settings.examples.breakfast;
const END = 9 * 60 + 30;

/** The strip's share of the width for each made-up task, with the gap before it. */
const STRIP = [
  { color: 'marigold', gap: 4, width: 30 },
  { color: 'sky', gap: 8, width: 24 },
  { color: 'rose', gap: 5, width: 18 },
] as const;

/** From design/logo/mark-small.svg, as on the reminders themselves. */
function Worm({ color }: { color: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 256 256">
      <G transform="translate(12 30.11) scale(0.9789)">
        <Path
          fill={color}
          d="M4 154L24 154C35.05 154 44 145.85 44 131.6L44 76.16C44 27.72 74.44 0 112 0C149.56 0 180 27.72 180 76.16L180 79.6C180 93.85 188.95 102 200 102L214 102A23 23 0 0 1 214 148L200 148C162.44 148 132 120.28 132 71.84L132 68.4C132 54.15 123.05 46 112 46C100.95 46 92 54.15 92 68.4L92 123.84C92 172.28 61.56 200 24 200L4 200A4 4 0 0 1 0 196V158A4 4 0 0 1 4 154Z"
        />
      </G>
    </Svg>
  );
}

function Example({ look, theme }: { look: Settings['reminderLook']; theme: Theme }) {
  const format = useTimeFormat();
  const until = text.until(format.bare(END));
  const { blocks, blockInk } = theme;
  const words = (label: string, style: object, color: string) => (
    <Text numberOfLines={1} maxFontSizeMultiplier={MAX_TEXT_SCALE} style={[style, { color }]}>
      {label}
    </Text>
  );
  if (look === 'block') {
    return (
      <View style={[styles.row, styles.block, { backgroundColor: blocks.marigold }]}>
        <TaskIcon icon="meal" size={22} color={blockInk} strokeWidth={2.2} />
        <View style={styles.grow}>{words(TITLE, type.block, blockInk)}</View>
        {words(until, type.small, blockInk)}
      </View>
    );
  }
  if (look === 'simple') {
    return (
      <View style={styles.row}>
        <View style={styles.grow}>
          {words(TITLE, type.block, theme.ink)}
          {words(until, type.small, theme.muted)}
        </View>
        <View style={[styles.tile, { backgroundColor: blocks.marigold }]}>
          <TaskIcon icon="meal" size={24} color={blockInk} strokeWidth={2.2} />
        </View>
      </View>
    );
  }
  return (
    <View style={styles.strip}>
      <View style={styles.row}>
        {words(TITLE, type.block, theme.ink)}
        {words(until, type.small, theme.muted)}
      </View>
      <View style={[styles.hours, { backgroundColor: theme.ribbon }]}>
        {STRIP.map(({ color, gap, width }, index) => (
          <View
            key={color}
            style={[
              styles.hour,
              index > 0 && styles.later,
              { backgroundColor: blocks[color], marginLeft: `${gap}%`, width: `${width}%` },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

/** Chooses how reminders are drawn, with an example of each. A test reminder shows the real thing. */
export function ReminderLooks({ theme }: { theme: Theme }) {
  const look = useSetting('reminderLook');
  return (
    <>
      <Text maxFontSizeMultiplier={MAX_TEXT_SCALE} style={[type.body, { color: theme.muted }]}>
        {text.look}
      </Text>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.card, { backgroundColor: theme.background }]}
      >
        <View style={styles.row}>
          <Worm color={theme.now} />
          <Text maxFontSizeMultiplier={MAX_TEXT_SCALE} style={[type.small, { color: theme.muted }]}>
            {strings.appName}
          </Text>
        </View>
        <View style={styles.example}>
          <Example look={look} theme={theme} />
        </View>
      </View>
      <OptionRow
        options={CHOICES.reminderLook}
        selected={look}
        label={(option) => text.looks[option]}
        theme={theme}
        onSelect={(reminderLook) => {
          tick();
          changeSettings({ reminderLook });
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 22, paddingHorizontal: 14, paddingTop: 11, paddingBottom: 13, gap: 9 },
  // As tall as the tallest, so the panel doesn't jump between them.
  example: { minHeight: 56, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  grow: { flex: 1 },
  block: { minHeight: 48, borderRadius: 14, paddingHorizontal: 13 },
  tile: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  strip: { gap: 6 },
  hours: { flexDirection: 'row', height: 21, borderRadius: 7, overflow: 'hidden' },
  hour: { height: 21, borderRadius: 5 },
  later: { height: 15, marginTop: 3 },
});
