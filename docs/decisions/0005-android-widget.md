# 5. The Android widget is our own small module

Date: 27 December 2026. Status: accepted for Android. The iOS widget is not built yet.

**Choice:** `modules/widget`, a small Kotlin module that draws the home screen widget with Android's own `RemoteViews` and no added libraries.

**How it works**

- `src/domain/glance.ts` lists what the widget shows from each moment on, for two weeks. `widgetPlan.ts` turns that into words and colours, and the app hands it over after every change.
- Kotlin picks the entry for the current minute, so the rules for "now" and "next" exist once, in TypeScript. iOS widgets take the same kind of list, so it can be used again there.
- An alarm redraws the widget at the next change, and every minute while a task is on. It never wakes the phone: with the screen off it waits until the screen is on.

**Why not a library** (checked on this date)

- `expo-widgets` 58 supports Android, and lets widgets be written in TypeScript. It starts a second JavaScript engine to draw them and adds Expo UI, Glance and WorkManager. Nothing in its Android code redraws a widget as time passes, so we would still write that part. Worth another look for iOS.
- `react-native-android-widget` 0.26 draws the widget as a picture from JavaScript run in the background, and adds WorkManager and an SVG library.

**Cost**

- Layouts are Android XML, separate from the app's components. The colours in `values/colors.xml` repeat a few from `theme.ts`, and the icons are copies made by `scripts/make-widget-icons.mjs`.
- Android doesn't load an app's own fonts in a widget, so it uses the phone's font.
- After two weeks without opening the app, the widget asks to be opened.
- The name in the phone's list of widgets is an Android resource, not in `src/strings`.
- `DayWidget` can't be renamed once released, or widgets already placed would disappear.
