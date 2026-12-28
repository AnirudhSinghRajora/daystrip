# 7. Settings in a store of their own, and themes as plain files

Date: 28 December 2026. Status: accepted.

**Choice:** settings are one small JSON object in `expo-sqlite/kv-store`, a file separate from the tasks. Themes are plain files with about 25 colours each, in `src/ui/themes`.

**Why settings are separate**

- Nothing that goes wrong with a setting can stop the tasks from opening. A value that can't be read becomes its default, and the others stay.
- Only what differs from the defaults is saved, so a better default reaches everyone who never chose.
- They are read before the first screen, so the app never opens in the wrong theme.
- They belong to a phone, not to a plan: a small phone may want a taller day than a tablet. So a backup leaves them out. That can change without breaking old backups.

**How themes work**

- A theme has a light and a dark half, and six task colours used in both. The names of the six stay the same, so a sky task is still "sky" in every theme and in every backup.
- `themes.test.ts` measures the contrast of everything that is read, in both halves, and that task colours can be told apart. A theme that can't be read fails the tests. Some borrowed colours were changed for this.
- The theme page shows a new theme first, and the day behind it follows when there is time, so a tap feels immediate.
- Someone who always wants light or dark also gets it on the opening screen, from Android 12. `modules/nightmode` tells Android.

**Why no colour editor:** every colour here is checked against the others, and one made by hand would often be hard to read. Adding a theme is one file, so people can send us theirs.

**Cost**

- Settings don't move to a new phone with a backup.
- Every new part of the interface has to be looked at in more than one theme.
