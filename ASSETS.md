# Third-party assets

| Asset               | Used for                      | Source                                       | Licence                   |
| ------------------- | ----------------------------- | -------------------------------------------- | ------------------------- |
| Bricolage Grotesque | All text                      | `@expo-google-fonts/bricolage-grotesque`     | SIL Open Font License 1.1 |
| Lucide icons        | Task, button and widget icons | `lucide-react-native`                        | ISC                       |
| Logo and wordmark   | App icon, store, README       | Our own, made by `scripts/make-logo.py`      | GPL-3.0, like Daystrip    |
| Time's up sound     | The end of a focus view       | Our own, made by `scripts/make-sounds.py`    | GPL-3.0, like Daystrip    |
| Completion sound    | Completing a task             | Our own, made by `scripts/make-sounds.py`    | GPL-3.0, like Daystrip    |
| Catppuccin colours  | A theme                       | https://github.com/catppuccin/catppuccin     | MIT                       |
| Rosé Pine colours   | A theme                       | https://github.com/rose-pine/rose-pine-theme | MIT                       |
| Everforest colours  | A theme                       | https://github.com/sainnhe/everforest        | MIT                       |
| Nord colours        | A theme                       | https://github.com/nordtheme/nord            | MIT                       |
| Gruvbox colours     | A theme                       | https://github.com/morhetz/gruvbox           | MIT/X11                   |
| Dracula colours     | A theme                       | https://github.com/dracula/dracula-theme     | MIT                       |

The borrowed themes use colours only, no code. Where text would have been hard to read, we changed a shade. Nord has no light theme, so that half is ours, made from its colours. The Daystrip and High contrast themes are our own.

The task icons are drawings made from Lucide's by `scripts/make-icons.mjs`, and the widgets use the same ones. The preview pictures in `modules/widget` are the widgets' own drawings.

The images in `assets/` are made from the logo by `scripts/make-logo.py`. The wordmark's letters are drawn by us, not set in a font. The line under it in the README header is Bricolage Grotesque, converted to outlines.
