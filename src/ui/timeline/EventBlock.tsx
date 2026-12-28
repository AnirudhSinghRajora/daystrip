import CalendarDays from 'lucide-react-native/icons/calendar-days';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { CalendarEvent } from '../../domain/calendar';
import type { Lane } from '../../domain/layout';
import { strings } from '../../strings';
import { TAP_SLOP, type Theme, type } from '../theme';
import type { TimeFormat } from '../useTimeFormat';
import { blockBox, blockGeometry } from './blockGeometry';
import { LINE } from './blockShape';
import { MAX_TEXT_SCALE, type Metrics } from './useMetrics';

const textStyle = { normal: type.block, small: type.blockSmall, tiny: type.label } as const;
const RANGE_LINE = 17;
const PADDING = 14;

interface Props {
  event: CalendarEvent;
  lane: Lane;
  /** It has ended. */
  past: boolean;
  metrics: Metrics;
  format: TimeFormat;
  theme: Theme;
  onOpen: (event: CalendarEvent) => void;
}

/**
 * Something from the phone's calendar. Quieter than a task, with a stripe in place of a full
 * colour and no ring, because it can't be moved or finished here.
 */
export const EventBlock = memo(function EventBlock(props: Props) {
  const { event, lane, past, metrics, format, theme, onOpen } = props;
  const { left, width } = blockBox(lane, metrics);
  const { height, radius, shape } = blockGeometry(event, width, metrics);
  const title = event.entry.title || strings.calendar.untitled;
  const from = format.time(event.from);
  const range =
    event.until === event.from ? from : strings.timeRange(from, format.time(event.until));

  const room = height / metrics.scale - PADDING;
  const line = LINE[shape.text];
  const showRange = width / metrics.scale >= 130 && room >= line + RANGE_LINE;
  const lines = Math.max(1, Math.floor((room - (showRange ? RANGE_LINE : 0)) / line));
  const tall = room >= line * 2;

  const open = () => onOpen(event);
  const tap = useTapGesture({
    maxDistance: TAP_SLOP,
    onActivate: () => {
      'worklet';
      scheduleOnRN(open);
    },
  });

  return (
    <GestureDetector gesture={tap}>
      <Animated.View
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(160)}
        layout={LinearTransition.duration(180)}
        accessible
        accessibilityRole="button"
        accessibilityLabel={strings.calendar.event(title, range)}
        accessibilityHint={strings.calendar.hint}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={open}
        style={[styles.block, { left, top: event.start * metrics.perMinute, width, height }]}
      >
        <View
          style={[
            styles.face,
            { borderRadius: radius, backgroundColor: theme.chip, opacity: past ? 0.75 : 1 },
          ]}
        >
          <View style={[styles.stripe, { backgroundColor: event.entry.color }]} />
          <View style={[styles.content, tall ? styles.top : styles.middle]}>
            <View style={styles.text}>
              <Text
                numberOfLines={lines}
                maxFontSizeMultiplier={MAX_TEXT_SCALE}
                style={[textStyle[shape.text], { color: theme.ink }]}
              >
                {title}
              </Text>
              {showRange && (
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={MAX_TEXT_SCALE}
                  style={[type.small, { color: theme.muted }]}
                >
                  {range}
                </Text>
              )}
            </View>
            {shape.layout === 'row' && shape.icon && (
              <CalendarDays
                size={(shape.smallRing ? 13 : 16) * metrics.scale}
                color={theme.muted}
                strokeWidth={2.2}
              />
            )}
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
});

const styles = StyleSheet.create({
  block: { position: 'absolute' },
  // Apart from the block, whose own opacity belongs to its fade.
  face: { flex: 1, flexDirection: 'row', overflow: 'hidden' },
  stripe: { width: 5 },
  content: { flex: 1, flexDirection: 'row', paddingLeft: 9, paddingRight: 11, gap: 8 },
  top: { alignItems: 'flex-start', paddingTop: 8 },
  middle: { alignItems: 'center' },
  text: { flex: 1 },
});
