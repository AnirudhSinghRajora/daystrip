import { InboxButton } from './inbox/InboxButton';
import { ADD_BUTTON_SIZE, AddButton } from './sheet/AddButton';
import { space, type Theme } from './theme';
import { UndoBar } from './timeline/UndoBar';
import type { Notice } from './useTasks';

interface Props {
  /** False while something else needs the space. */
  visible: boolean;
  notice: Notice | null;
  /** Tasks in the inbox. */
  waiting: number;
  bottom: number;
  theme: Theme;
  onInbox: () => void;
  onAdd: () => void;
  onNoticeExpire: () => void;
}

/** What floats over the bottom of the day while nothing is open. */
export function DayButtons(props: Props) {
  const { visible, notice, waiting, bottom, theme, onInbox, onAdd, onNoticeExpire } = props;
  return (
    <>
      {visible && (
        <>
          <InboxButton count={waiting} bottom={bottom} theme={theme} onPress={onInbox} />
          <AddButton bottom={bottom} theme={theme} onPress={onAdd} />
        </>
      )}
      {notice && (
        <UndoBar
          key={notice.key}
          message={notice.message}
          bottom={bottom + ADD_BUTTON_SIZE + space.s}
          theme={theme}
          onUndo={notice.undo}
          onExpire={onNoticeExpire}
        />
      )}
    </>
  );
}
