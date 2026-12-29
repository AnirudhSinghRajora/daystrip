# 9. Task icons are drawings with names of our own

Date: 29 December 2026. Status: accepted.

## Decision

- Tasks have one of 372 icons from Lucide, in 11 groups. The list is `src/domain/icons.ts`.
- A name in that list is saved with tasks and in backups, so it is never renamed or removed.
- `scripts/make-icons.mjs` makes one line of drawing for each, with only moves, lines and curves. The app and the Android widgets draw the same line.
- The app hands the widgets the drawings of the icons in their plan. There is no second copy in Kotlin.
- The name of a task still picks an icon. One that was chosen by hand stays when the task is renamed.
- Nothing extra is stored for that: an icon that doesn't follow from the name must have been chosen.
- The icons chosen lately are kept on the phone, like settings, and aren't in backups.

## Why

- Lucide's components would each be loaded when the app opens, whether or not a task uses them. Text costs almost nothing until it is drawn.
- Lucide sometimes renames icons. Our names don't change with it.
- Every icon needs words to be found by, and those need translating. So the list is chosen by hand, and leaves out brands, arrows and icons for apps.

## Cost

- After an update, widgets show a plain ring instead of icons until the app has been opened once.
- An older version shows a plain circle for an icon it doesn't know.
- If the words that pick an icon change, an icon that was picked by the old ones counts as chosen.
