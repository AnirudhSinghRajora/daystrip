import { requireOptionalNativeModule } from 'expo';

interface Native {
  /** Asks where to save a text file. False if nothing was chosen. */
  save(name: string, text: string): Promise<boolean>;
  /** Asks for a file and reads it as text. Null if nothing was chosen. */
  open(): Promise<string | null>;
}

/** Null where it doesn't exist yet: on iOS, and in builds made before this module. */
export const nativeFiles = requireOptionalNativeModule<Native>('DaystripFiles');
