# Architecture

Daystrip is one Expo app written in TypeScript, with no server.

| Layer         | Holds                                                                                                                                                                                                                                   | May import                                             |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `src/domain`  | Tasks, time, layout and repeat rules                                                                                                                                                                                                    | Nothing outside `domain`                               |
| `src/data`    | Saved tasks, format upgrades and backups                                                                                                                                                                                                | `domain`                                               |
| `src/ui`      | Screens, components, theme, haptics                                                                                                                                                                                                     | `domain`, `strings`, and `data` through its `index.ts` |
| `src/strings` | All text people see, one file per language                                                                                                                                                                                              | Nothing                                                |
| `modules`     | Small native modules: `sounds` for interface sounds, `reminders` for alarms, `files` for saving and opening files, `widget` for the home screen, `calendar` for reading the phone's calendar, `nightmode` for opening in light or dark. | Nothing above                                          |

`npm run lint` fails if `domain` imports React, React Native or Expo, if `data` imports screens, or if `ui` goes around `data` to the database.

## Rules that shape the code

- **Times are wall-clock.** A planned time is a local date plus minutes since midnight, never a UTC instant, so 7:00 stays 7:00 after travel or a clock change.
- **Changes show first, then save.** `useTasks` applies a change with `updateTasks` and saves the tasks that differ. There is one path, so a new kind of change can't forget to save.
- **Reminders follow the tasks.** After every saved change, `useReminders` hands the whole list to `modules/reminders`, which fires them without the app. See [decision 3](decisions/0003-android-reminders.md).
- **So do the widgets.** The app hands over the next two weeks the same way, and Kotlin draws them from that. What is tapped on a widget waits in a list until the app saves it, so it works with the app closed. Calendar events aren't handed over: the widgets read those from the phone each time they are drawn. See [decision 5](decisions/0005-android-widget.md).
- **Reminders look like the app.** `modules/reminders` decides when one comes and always has a plain version. `modules/widget` dresses it, because it already knows the day, the theme and how to draw. See [decision 8](decisions/0008-how-reminders-look.md).
- **An icon is a name and a drawing.** Tasks and backups store the name from `src/domain/icons.ts`. `scripts/make-icons.mjs` turns Lucide's icons into one line of drawing each, so hundreds of them cost nothing when the app opens. The widgets get the drawings they need with the plan. See [decision 9](decisions/0009-task-icons.md).
- **Calendar events are guests.** `useCalendar` reads them from the phone and nothing saves them. They share lanes with tasks and count as busy time, but only tasks can be moved or finished. See [decision 6](decisions/0006-phone-calendar.md).
- **Stored data is upgraded in steps.** To change the format, add a step to `src/data/migrations.ts` with a test. See [decision 2](decisions/0002-sqlite-storage.md).
- **Routines are rules.** A routine is stored as a rule plus exceptions by date, not as endless rows. The store works out each day's task when it is asked for. Changing or finishing one day stores that day as a task of its own, with an exception so the rule doesn't make it twice. Changing "this and following days" ends the rule and starts a new one.
- **The inbox is separate from the days.** A task there has no date or start, so it has its own table and no reminders. Moving it to a day or back happens in one step in the store, so it can't end up in both places or neither.
- **A backup holds everything you planned.** Anything new that is saved with the tasks must also go into `Everything`, the backup file and its tests, or restoring would lose it. See [Backup format](BACKUP_FORMAT.md).
- **Settings are kept apart from tasks.** They have a small store of their own, so nothing that goes wrong there can touch a task, and they belong to the phone, so a backup leaves them out. `src/domain/settings.ts` lists them with their defaults. Components read one with `useSetting`. See [decision 7](decisions/0007-settings-and-themes.md).
- **Colours come from the theme.** A component gets its `theme` from the screen. Only the files in `src/ui/themes` name a colour.
- **The countdown reads the clock.** The focus view works out the time left from the wall clock once a second, instead of counting down, so it is right after the app was away. Asking for more time changes the task itself, so the day always shows the truth.
- **The logo stays until the day is in place.** `src/ui/opening.ts` holds the opening screen until the timeline has scrolled to now, or for 3 seconds at most.
- **Steps live inside their task.** They are a short JSON list in the task's own row, because they are always read with it. A routine keeps them unticked, so every day starts fresh.
- **The ruler stays, tasks move.** Changing the day slides only the tasks, because the hours are the same every day. The next day is loaded while the current one leaves.
- **Drags run on the UI thread.** React state changes when a finger lifts, or when a snapped value changes, not on every frame.
- **No internet access.** The release app can't go online, because `app.json` blocks the permission. Development builds get it back from `plugins/withDebugInternet.js`, to load code from your computer. The optional AI feature will need this decision revisited.
