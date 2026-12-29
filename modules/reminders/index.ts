import { requireOptionalNativeModule } from 'expo';

export interface NativeReminder {
  key: string;
  taskId: string;
  title: string;
  body: string;
  date: string;
  at: number;
  until: number;
  /** Comes before the start, with another one to follow. */
  early: boolean;
}

/** What the phone writes on reminders by itself. */
export interface ReminderWords {
  /** Their name in the phone's own notification settings. */
  channel: string;
  done: string;
  later: string;
  testTitle: string;
  testBody: string;
}

export interface ReminderStatus {
  /** Notifications may be shown. */
  allowed: boolean;
  /** Android lets alarms go off at the exact minute. */
  exact: boolean;
  /** Android won't hold the app back to save battery. */
  unrestricted: boolean;
}

interface Native {
  /** Takes a list of NativeReminder and the ReminderWords, both as JSON. */
  set(reminders: string, words: string): Promise<void>;
  status(): ReminderStatus;
  /** Uses the words that were last handed over. */
  sendTest(seconds: number): void;
  openNotificationSettings(): void;
  openAppSettings(): void;
}

/** Null where reminders don't exist yet: on iOS, and in builds made before this module. */
export const nativeReminders = requireOptionalNativeModule<Native>('DaystripReminders');
