import { type ComponentRef, useRef } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { tidySteps, toggleStep } from '../../domain/steps';
import type { NO_DETAILS, Task } from '../../domain/task';
import { strings } from '../../strings';
import { tick } from '../haptics';
import { type Theme, type } from '../theme';
import { StepRow } from './StepRow';

const text = strings.details;

export type DetailValues = typeof NO_DETAILS;

/** In a few words, for the button that opens them. */
export function describeDetails({ note, steps }: Pick<Task, 'note' | 'steps'>): string {
  const count = tidySteps(steps).length;
  const hasNote = note.trim() !== '';
  return count > 0 || hasNote ? text.summary(count, hasNote) : text.none;
}

interface Props {
  value: DetailValues;
  theme: Theme;
  onChange: (value: DetailValues) => void;
  /** The keyboard is about to open. */
  onFocus: () => void;
}

/** A note, and the steps a task is made of. */
export function Details({ value, theme, onChange, onFocus }: Props) {
  const { note, steps } = value;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const inputs = useRef<Array<ComponentRef<typeof TextInput> | null>>([]);

  const write = (index: number, title: string) => {
    const next = [...steps];
    next[index] = { title, done: steps[index]?.done ?? false };
    onChange({ note, steps: next });
  };

  return (
    <ScrollView
      ref={scroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <TextInput
        value={note}
        onChangeText={(note) => onChange({ note, steps })}
        onFocus={onFocus}
        multiline
        scrollEnabled={false}
        maxFontSizeMultiplier={1.4}
        accessibilityLabel={text.note}
        placeholder={text.notePlaceholder}
        placeholderTextColor={theme.muted}
        selectionColor={theme.now}
        cursorColor={theme.now}
        style={[type.body, styles.note, { color: theme.ink, backgroundColor: theme.chip }]}
      />
      <View>
        {/* The empty line at the end turns into a step as soon as something is typed. */}
        {[...steps, undefined].map((step, index) => (
          <StepRow
            // biome-ignore lint/suspicious/noArrayIndexKey: a step is only known by its place
            key={index}
            step={step}
            theme={theme}
            inputRef={(input) => {
              inputs.current[index] = input;
            }}
            onChange={(title) => {
              write(index, title);
              // Makes room for the new empty line.
              if (!step) requestAnimationFrame(() => scroll.current?.scrollToEnd());
            }}
            onFocus={onFocus}
            onEnter={() => step && inputs.current[index + 1]?.focus()}
            onToggle={() => {
              tick();
              onChange({ note, steps: toggleStep(steps, index) });
            }}
            onRemove={() => {
              tick();
              onChange({ note, steps: steps.filter((_, at) => at !== index) });
            }}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  note: {
    minHeight: 72,
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 6,
    textAlignVertical: 'top',
  },
});
