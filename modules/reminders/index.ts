import { requireOptionalNativeModule } from 'expo';

export interface NativeReminder {
  key: string;
  taskId: string;
  title: string;
  body: string;
  date: string;
  at: number;
  until: number;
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
  set(json: string, channelName: string): Promise<void>;
  status(): ReminderStatus;
  sendTest(title: string, body: string, seconds: number, channelName: string): void;
  openNotificationSettings(): void;
  openAppSettings(): void;
  openAutostartSettings(): void;
}

/** Null where reminders don't exist yet: on iOS, and in builds made before this module. */
export const nativeReminders = requireOptionalNativeModule<Native>('DaystripReminders');
