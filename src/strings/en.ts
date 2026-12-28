import type { Nudge } from '../domain/adjust';
import type { IconKeywords } from '../domain/guessIcon';
import type { TaskColor } from '../domain/task';

const colors: Record<TaskColor, string> = {
  marigold: 'Marigold',
  coral: 'Coral',
  sky: 'Sky',
  moss: 'Moss',
  rose: 'Rose',
  lagoon: 'Lagoon',
};

/** Words in a task's title that pick its icon. Lower case, whole words. */
const iconKeywords: IconKeywords = {
  call: ['call', 'phone', 'ring', 'meeting', 'standup', 'interview'],
  coffee: ['coffee', 'tea', 'chai', 'break'],
  meal: ['breakfast', 'lunch', 'dinner', 'cook', 'eat', 'meal'],
  exercise: ['gym', 'workout', 'exercise', 'yoga', 'run', 'stretch', 'training'],
  walk: ['walk', 'dog', 'hike'],
  study: ['study', 'read', 'class', 'lecture', 'homework', 'revise', 'exam'],
  shopping: ['shop', 'shopping', 'groceries', 'buy'],
  home: ['clean', 'laundry', 'tidy', 'dishes', 'chores'],
  travel: ['drive', 'commute', 'bus', 'train', 'flight', 'travel'],
  music: ['music', 'guitar', 'piano', 'practice', 'sing'],
  sleep: ['sleep', 'nap', 'bed', 'wind'],
  sun: ['morning', 'wake', 'shower', 'routine'],
  work: ['work', 'code', 'write', 'email', 'emails', 'report', 'project', 'focus'],
};

/** English is the source language. Copy this file to add another one. */
export const en = {
  duration: (hours: number, minutes: number) =>
    [hours > 0 && `${hours}h`, (minutes > 0 || hours === 0) && `${minutes}m`]
      .filter(Boolean)
      .join(' '),
  plannedAhead: (duration: string, isToday: boolean) =>
    isToday ? `${duration} planned ahead` : `${duration} planned`,
  doneCount: (count: number) => (count > 0 ? `${count} done` : 'This day has passed'),
  backToToday: 'Back to today',
  nothingAhead: 'Nothing left to do today',
  emptyDay: 'Tap a time to plan something',
  emptyPast: 'Nothing was planned',
  notSaved: {
    title: 'That change isn’t saved',
    body: 'You can see it now, but it may be gone next time. Check that your phone has free space, then make the change again.',
  },
  cannotOpen: {
    title: 'Your tasks couldn’t be opened',
    body: 'Nothing has been deleted. Close Daystrip and open it again. If that doesn’t help, install the newest version over this one, and don’t uninstall, because that removes your tasks.',
  },
  timeRange: (from: string, to: string) => `${from} – ${to}`,
  now: (time: string) => `Now, ${time}`,
  taskSummary: (title: string, range: string, duration: string) =>
    `${title}, ${range}, ${duration}`,
  markDone: 'Mark as done',
  markNotDone: 'Mark as not done',
  addTask: 'Add task',
  addToDay: 'Add to day',
  edit: 'Edit',
  save: 'Save',
  delete: 'Delete',
  deleted: (title: string) => `Deleted ${title}`,
  moved: (day: string) => `Moved to ${day}`,
  dayBefore: 'A day earlier',
  dayAfter: 'A day later',
  today: 'Today',
  undo: 'Undo',
  startsOn: (day: string) => `First one is ${day}`,
  focus: {
    open: (title: string, left: string) => `Focus on ${title}, ${left}`,
    left: (duration: string) => `${duration} left`,
    leftUntil: (time: string) => `left, until ${time}`,
    seconds: (count: number) => `${count}s`,
    over: 'Time’s up',
    overHint: 'Finish up, or take a little longer.',
    done: 'Done!',
    next: (title: string, time: string) => `Next: ${title} at ${time}`,
    extend: '5 more minutes',
    finish: 'Done',
  },
  details: {
    none: 'Note and steps',
    note: 'Note',
    notePlaceholder: 'Anything worth remembering',
    step: 'Step',
    addStep: 'Add a step',
    removeStep: (title: string) => `Remove ${title || 'this step'}`,
    /** What a task has, for the button that opens it. At least one of them. */
    summary: (steps: number, hasNote: boolean) => {
      const count = steps === 1 ? '1 step' : `${steps} steps`;
      if (steps === 0) return 'Has a note';
      return hasNote ? `${count} and a note` : count;
    },
    progress: (done: number, total: number) => `${done} of ${total} done`,
    /** Beside the time on a block, where space is short. */
    progressShort: (done: number, total: number) => `${done} of ${total}`,
    hint: 'Opens the note and steps',
    back: 'Back to the task',
  },
  inbox: {
    title: 'Inbox',
    open: (count: number) => (count > 0 ? `Inbox, ${count} waiting` : 'Inbox'),
    placeholder: 'Something for later',
    add: 'Add to inbox',
    empty: 'For things that don’t have a time yet. Drag them onto your day when you’re ready.',
    hint: 'Hold and drag onto your day, or tap to pick a time.',
    pickTime: 'Pick a time',
    keep: 'Keep in inbox',
    kept: 'Kept in your inbox',
    movedIn: 'Moved to your inbox',
    planned: (time: string) => `Planned for ${time}`,
  },
  repeat: {
    never: 'Doesn’t repeat',
    everyDay: 'Every day',
    workdays: 'Weekdays',
    everyDays: (count: number) => `Every ${count} days`,
    kinds: { never: 'Off', daily: 'Daily', weekly: 'Weekly', interval: 'Every few days' },
    moreOften: 'Repeat more often',
    lessOften: 'Repeat less often',
    onlyThis: 'Only this day',
    following: 'This and following days',
    saveOnlyThis: 'Save for this day only',
    saveFollowing: 'Save from this day on',
    deleteTitle: (title: string) => `Delete ${title}`,
    deletedFollowing: (title: string) => `Ended ${title}`,
    spoken: 'repeats',
  },
  reminders: {
    /** Shown in the phone's own notification settings. */
    channel: 'Task reminders',
    off: 'Off',
    start: 'Start',
    none: 'No reminder',
    atStart: 'Remind at start',
    before: (duration: string) => `Remind ${duration} before`,
    change: 'Shows the choices',
    startsAt: (time: string) => `Starts at ${time}`,
    open: 'Reminders',
    openBlocked: 'Reminders are off',
    on: 'Reminders are on',
    blocked: {
      title: 'Reminders are off',
      body: 'Your phone isn’t letting Daystrip send notifications, so no reminders will arrive. Everything else works.',
    },
    allow: 'Turn on reminders',
    late: 'Your phone isn’t letting Daystrip set exact alarms, so reminders may come late.',
    xiaomi:
      'On Xiaomi phones, turn on Autostart for Daystrip. Without it, a restart can stop reminders until you open the app again. Also set its battery saver to “No restrictions”.',
    strict:
      'This phone may stop apps in the background, which can make reminders late or lose them. Set battery use for Daystrip to “Unrestricted”.',
    autostart: 'Open Autostart',
    battery: 'Open app settings',
    openSettings: 'Open app settings',
    sendTest: 'Send a test reminder',
    testSent: (seconds: number) => `Coming in ${seconds} seconds. Lock your phone.`,
    test: { title: 'Test reminder', body: 'Reminders can reach you.' },
  },
  more: 'More',
  calendar: {
    title: 'Calendar',
    off: 'Show your phone’s calendar on the timeline',
    on: (count: number) => (count === 1 ? 'Showing 1 calendar' : `Showing ${count} calendars`),
    about:
      'See your events beside your tasks, so you can plan around them. Daystrip only reads your calendar. It never changes it, and nothing leaves your phone.',
    allow: 'Show my calendar',
    refused: 'Your phone isn’t letting Daystrip read your calendar. You can allow it in settings.',
    openSettings: 'Open app settings',
    choose: 'Choose what to show.',
    none: 'There are no calendars on this phone yet. Once you add one, it shows up here.',
    untitled: 'No title',
    event: (title: string, range: string) => `${title}, ${range}, from your calendar`,
    hint: 'Opens it in your calendar app',
    allDay: (title: string, others: number) => (others > 0 ? `${title} +${others}` : title),
    allDaySpoken: (titles: string) => `All day: ${titles}`,
  },
  backup: {
    title: 'Backup',
    summary: 'Save your tasks to a file, or restore them',
    about:
      'Your tasks are only on this phone. A backup is a file with all of them, to keep somewhere safe or move to a new phone.',
    save: 'Save a backup',
    choose: 'Restore a backup',
    saved: 'Backup saved.',
    notSaved: 'The backup couldn’t be saved there. Try another folder.',
    notOpened: 'That file couldn’t be opened. Nothing has changed.',
    unreadable: {
      notBackup: 'That file isn’t a Daystrip backup. Nothing has changed.',
      newer: 'That backup is from a newer Daystrip. Update the app, then try again.',
      damaged: 'Part of that backup can’t be read, so nothing has changed.',
    },
    contents: (tasks: number, repeating: number, inbox: number) => {
      const parts = [
        tasks > 0 && (tasks === 1 ? '1 task' : `${tasks} tasks`),
        repeating > 0 && `${repeating} repeating`,
        inbox > 0 && `${inbox} in the inbox`,
      ];
      return parts.filter(Boolean).join(', ');
    },
    restoreTitle: 'Restore this backup?',
    found: (date: string, contents: string) => `Saved on ${date}: ${contents || 'nothing in it'}.`,
    replaces: (contents: string) => `It replaces what’s in Daystrip now: ${contents}.`,
    restore: 'Restore',
    cancel: 'Cancel',
    restored: 'Backup restored',
  },
  /**
   * On the home screen, where % stands for a time, a duration or a title. The widgets' own
   * names are in modules/widget, where Android looks for them.
   */
  widget: {
    hours: '%h',
    minutes: '%m',
    left: '% left',
    until: 'until %',
    now: 'now',
    in: 'in %',
    at: 'at %',
    following: 'then %',
    tomorrow: 'Tomorrow',
    tomorrowAt: 'Tomorrow at %',
    free: 'Free',
    amountFree: '% free',
    freeAt: 'free at %',
    freeUntil: 'free until %',
    freeFrom: 'from % to %',
    restOfDay: 'for the rest of the day',
    fromThen: 'from % on',
    full: 'Full',
    fullDay: 'No free time left today',
    empty: 'Nothing planned',
    allDone: 'All done today',
    waiting: 'Waiting',
    noneWaiting: 'Nothing waiting',
    fits: 'fits now',
    done: 'Done',
    undo: 'Undo',
    finish: 'Finish %',
    extend: '5 more minutes for %',
    place: 'Add % at %',
    /** In reminders for tasks added on a widget. */
    range: '% – %',
    startsAt: 'Starts at %',
  },
  titlePlaceholder: 'What are you doing?',
  close: 'Close',
  earlier: '15 minutes earlier',
  later: '15 minutes later',
  nudge: {
    earlier: 'Move 5 minutes earlier',
    later: 'Move 5 minutes later',
    shorter: 'Make 5 minutes shorter',
    longer: 'Make 5 minutes longer',
  } satisfies Record<Nudge, string>,
  nudgeShort: {
    earlier: 'Earlier',
    later: 'Later',
    shorter: 'Shorter',
    longer: 'Longer',
  } satisfies Record<Nudge, string>,
  colors,
  iconKeywords,
};

export type Strings = typeof en;
