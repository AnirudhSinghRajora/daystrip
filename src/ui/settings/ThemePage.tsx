import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { CHOICES, THEME_NAMES, type ThemeName } from '../../domain/settings';
import { strings } from '../../strings';
import { tick } from '../haptics';
import { OptionRow } from '../sheet/OptionRow';
import { ONE_ROW_TEXT, space, type Theme, type } from '../theme';
import { themeFor } from '../themes';
import { Preview } from './Preview';
import { Group, SwitchRow } from './rows';
import { changeSettings, useSettings } from './useSettings';

const text = strings.settings.theme;

/** Every theme, drawn in its own colours, and the day above to see the chosen one at work. */
export function ThemePage({ theme }: { theme: Theme }) {
  const settings = useSettings();
  const wide = useWindowDimensions().fontScale > ONE_ROW_TEXT;
  return (
    <>
      <Preview theme={theme} />
      <Group theme={theme}>
        <View style={styles.modes}>
          <OptionRow
            options={CHOICES.mode}
            selected={settings.mode}
            label={(mode) => text.modes[mode]}
            theme={theme}
            onSelect={(mode) => {
              tick();
              changeSettings({ mode });
            }}
          />
        </View>
      </Group>
      <View style={styles.cards} accessibilityRole="radiogroup">
        {THEME_NAMES.map((name) => (
          <Card
            key={name}
            name={name}
            shown={themeFor(name, theme.dark, settings.black)}
            selected={name === settings.theme}
            width={wide ? '100%' : '47%'}
            theme={theme}
          />
        ))}
      </View>
      <Group title={text.inTheDark} theme={theme}>
        <SwitchRow
          {...text.black}
          on={settings.black}
          theme={theme}
          onChange={(black) => {
            tick();
            changeSettings({ black });
          }}
        />
      </Group>
    </>
  );
}

interface CardProps {
  name: ThemeName;
  /** The theme the card is about, not the one it is drawn on. */
  shown: Theme;
  selected: boolean;
  width: '100%' | '47%';
  theme: Theme;
}

function Card({ name, shown, selected, width, theme }: CardProps) {
  const { marigold, sky, rose } = shown.blocks;
  return (
    <Pressable
      onPress={() => {
        tick();
        changeSettings({ theme: name });
      }}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={text.names[name]}
      style={({ pressed }) => [
        styles.card,
        {
          width,
          backgroundColor: shown.background,
          borderColor: selected ? theme.ink : theme.tick,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View style={[styles.day, { backgroundColor: shown.ribbon }]}>
        <View style={[styles.block, { backgroundColor: marigold, width: '100%' }]} />
        <View style={[styles.now, { backgroundColor: shown.now }]} />
        <View style={styles.pair}>
          <View style={[styles.block, styles.half, { backgroundColor: sky }]} />
          <View style={[styles.block, styles.half, { backgroundColor: rose }]} />
        </View>
      </View>
      <Text maxFontSizeMultiplier={1.6} style={[type.block, { color: shown.ink }]}>
        {text.names[name]}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  modes: { padding: 8 },
  cards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: space.m,
    marginTop: 14,
  },
  card: { flexGrow: 1, padding: 11, gap: 9, borderRadius: 21, borderWidth: 2.5 },
  day: { gap: 5, padding: 6, borderRadius: 12 },
  block: { height: 17, borderRadius: 6 },
  pair: { flexDirection: 'row', gap: 4 },
  half: { flex: 1, height: 24 },
  now: { height: 2, borderRadius: 1 },
});
