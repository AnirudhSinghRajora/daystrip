import { requireOptionalNativeModule } from 'expo';

export interface WidgetCard {
  title: string;
  /** Under the title. A card with `from` and `to` also gets the time left. */
  line?: string;
  icon?: string;
  /** Such as #F6BC3B. Without one, it is a message and not a task. */
  color?: string;
  /** Wall-clock minutes from midnight, for a task happening now. */
  from?: number;
  to?: number;
}

export interface WidgetPlan {
  /** The last date it covers. */
  through: string;
  /** How to say each number of minutes left, from 0 up. */
  left: string[];
  /** Soonest first. Each one shows until the next begins, and every date starts with one at 0. */
  entries: { date: string; at: number; cards: WidgetCard[] }[];
}

interface Native {
  /** Takes a WidgetPlan as JSON. */
  set(json: string): Promise<void>;
}

/** Null where the widget doesn't exist yet: on iOS, and in builds made before this module. */
export const nativeWidget = requireOptionalNativeModule<Native>('DaystripWidget');
