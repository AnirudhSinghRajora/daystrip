import { NativeModule, requireOptionalNativeModule } from 'expo';

export interface WidgetTask {
  id: string;
  title: string;
  icon: string;
  /** Such as #F6BC3B. */
  color: string;
  /** Wall-clock minutes from midnight. Left out for tasks with no time yet. */
  start?: number;
  minutes: number;
  done?: boolean;
  remind: number | null;
}

export interface WidgetPlan {
  /** The last date it covers. */
  through: string;
  /** Tasks by date. */
  days: Record<string, WidgetTask[]>;
  /** Tasks with no time yet, newest first. */
  inbox: WidgetTask[];
  words: Record<string, string>;
}

declare class Native extends NativeModule<{ onAction: () => void }> {
  /** Takes a WidgetPlan as JSON, and the keys of the actions already saved in it. */
  set(json: string, handled: string[]): Promise<void>;
  /** What was done on the widgets and not handled yet, as JSON, oldest first. */
  pending(): string;
}

/** Null where widgets don't exist yet: on iOS, and in builds made before this module. */
export const nativeWidget = requireOptionalNativeModule<Native>('DaystripWidget');
