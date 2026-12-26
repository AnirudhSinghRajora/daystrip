# Architecture

Daystrip is one Expo app written in TypeScript, with no server.

| Layer                | Holds                                                                       | May import                                 |
| -------------------- | --------------------------------------------------------------------------- | ------------------------------------------ |
| `src/domain`         | Tasks, time, layout and repeat rules                                        | Nothing outside `domain`                   |
| `src/data` (planned) | Storage, migrations, import and export                                      | `domain`                                   |
| `src/ui`             | Screens, components, theme, haptics                                         | `domain`, and `data` through one interface |
| `src/strings`        | All text people see, one file per language                                  | Nothing                                    |
| `modules`            | Small native modules. `sounds` plays interface sounds. Reminders come next. | Nothing above                              |

`npm run lint` fails if `domain` imports React, React Native or Expo.

## Rules that shape the code

- **Times are wall-clock.** A planned time is a local date plus minutes since midnight, never a UTC instant, so 7:00 stays 7:00 after travel or a clock change.
- **Routines are rules.** A routine is stored as a rule plus exceptions by date, not as endless rows.
- **Drags run on the UI thread.** React state changes when a finger lifts, or when a snapped value changes, not on every frame.
- **No internet access.** The release app can't go online, because `app.json` blocks the permission. Development builds get it back from `plugins/withDebugInternet.js`, to load code from your computer. The optional AI feature will need this decision revisited.
