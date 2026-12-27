import Plus from 'lucide-react-native/icons/plus';
import X from 'lucide-react-native/icons/x';
import type { ComponentRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import type { Step } from '../../domain/task';
import { strings } from '../../strings';
import { StepCircle } from '../StepCircle';
import { type Theme, type } from '../theme';

const text = strings.details;

interface Props {
  /** Undefined for the empty line that adds one. */
  step: Step | undefined;
  theme: Theme;
  inputRef: (input: ComponentRef<typeof TextInput> | null) => void;
  onChange: (title: string) => void;
  onFocus: () => void;
  onEnter: () => void;
  onToggle: () => void;
  onRemove: () => void;
}

/** A step being written. */
export function StepRow(props: Props) {
  const { step, theme, inputRef, onChange, onFocus, onEnter, onToggle, onRemove } = props;
  return (
    <View style={styles.row}>
      {step ? (
        <Pressable
          onPress={onToggle}
          accessibilityRole="checkbox"
          accessibilityLabel={step.title}
          accessibilityState={{ checked: step.done }}
          style={styles.side}
        >
          <StepCircle done={step.done} ink={theme.ink} behind={theme.ribbon} />
        </Pressable>
      ) : (
        <View style={styles.side}>
          <Plus size={20} color={theme.muted} strokeWidth={2.6} />
        </View>
      )}
      <TextInput
        ref={inputRef}
        value={step?.title ?? ''}
        onChangeText={onChange}
        onFocus={onFocus}
        onSubmitEditing={onEnter}
        submitBehavior="submit"
        returnKeyType="next"
        maxFontSizeMultiplier={1.4}
        accessibilityLabel={step ? text.step : text.addStep}
        placeholder={step ? undefined : text.addStep}
        placeholderTextColor={theme.muted}
        selectionColor={theme.now}
        cursorColor={theme.now}
        style={[type.body, styles.input, { color: theme.ink }, step?.done && styles.done]}
      />
      {step && (
        <Pressable
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={text.removeStep(step.title)}
          style={styles.side}
        >
          <X size={18} color={theme.muted} strokeWidth={2.4} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center' },
  side: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, paddingVertical: 10 },
  done: { textDecorationLine: 'line-through', opacity: 0.7 },
});
