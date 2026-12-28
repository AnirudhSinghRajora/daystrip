import { NativeModule, requireOptionalNativeModule } from 'expo';

export interface PhoneCalendar {
  id: string;
  name: string;
  /** Whose it is, usually an email address. */
  account: string;
  color: string;
  shown: boolean;
}

/** One time something happens, as the phone's calendar gives it. */
export interface PhoneEvent {
  event: string;
  title: string;
  /** Moments in time, in milliseconds. For an all-day event, midnight UTC. */
  begin: number;
  end: number;
  allDay: boolean;
  color: string;
}

declare class Native extends NativeModule<{ onChange: () => void }> {
  allowed(): boolean;
  calendars(): Promise<PhoneCalendar[]>;
  events(from: number, to: number): Promise<PhoneEvent[]>;
  show(id: string, shown: boolean): void;
  openEvent(event: string, begin: number, end: number): boolean;
  openDay(moment: number): boolean;
  openAppSettings(): boolean;
}

/** Null where it doesn't exist yet: on iOS, and in builds made before this module. */
export const nativeCalendar = requireOptionalNativeModule<Native>('DaystripCalendar');
