import { NativeModule, requireOptionalNativeModule } from 'expo';

export interface WidgetTask {
  id: string;
  title: string;
  /** A name in the plan's `icons`. */
  icon: string;
  /** Such as #F6BC3B. */
  color: string;
  /** Wall-clock minutes from midnight. Left out for tasks with no time yet. */
  start?: number;
  minutes: number;
  done?: boolean;
  remind: number | null;
}

/** Colours that differ between light and dark, such as #FBFDFC. */
export interface WidgetShades {
  surface: string;
  /** Behind the bands of a day. */
  seam: string;
  ink: string;
  /** The theme's own colour, for reminders. */
  accent: string;
}

/** The same shades twice for someone who always wants light, or always dark. */
export interface WidgetLook {
  light: WidgetShades;
  dark: WidgetShades;
  blockInk: string;
  /** How strong the ink is for quieter text, up to 1. */
  muted: number;
}

export interface WidgetPlan {
  /** The last date it covers. */
  through: string;
  /** Tasks by date. */
  days: Record<string, WidgetTask[]>;
  /** Tasks with no time yet, newest first. */
  inbox: WidgetTask[];
  /** The drawings of the icons these tasks have, by name. See src/ui/icons/drawings.ts. */
  icons: Record<string, string>;
  words: Record<string, string>;
  look: WidgetLook;
  /** How reminders are drawn. */
  reminders: 'block' | 'simple' | 'strip';
}

declare class Native extends NativeModule<{ onAction: () => void }> {
  /** Takes a WidgetPlan as JSON, and the keys of the actions already saved in it. */
  set(json: string, handled: string[]): Promise<void>;
  /** What was done on the widgets and not handled yet, as JSON, oldest first. */
  pending(): string;
}

/** Null where widgets don't exist yet: on iOS, and in builds made before this module. */
export const nativeWidget = requireOptionalNativeModule<Native>('DaystripWidget');
