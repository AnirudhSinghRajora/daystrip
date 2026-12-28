import { REMIND_BEFORE } from '../../domain/reminders';
import type { Task } from '../../domain/task';
import { strings } from '../../strings';
import { OptionRow } from '../sheet/OptionRow';
import type { Theme } from '../theme';
import { formatDuration } from '../useTimeFormat';

const text = strings.reminders;
/** Stands in for null, which a row of options can't hold. */
const OFF = -1;
const OPTIONS = [OFF, ...REMIND_BEFORE];

const label = (minutes: number) =>
  minutes === OFF ? text.off : minutes === 0 ? text.start : formatDuration(minutes);

interface Props {
  remind: Task['remind'];
  theme: Theme;
  onChange: (remind: Task['remind']) => void;
}

export function RemindOptions({ remind, theme, onChange }: Props) {
  return (
    <OptionRow
      options={OPTIONS}
      selected={remind ?? OFF}
      label={label}
      theme={theme}
      onSelect={(minutes) => onChange(minutes === OFF ? null : minutes)}
    />
  );
}
