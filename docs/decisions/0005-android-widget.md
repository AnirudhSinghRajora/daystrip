# 5. The Android widgets are our own small module

Date: 27 December 2026. Status: accepted for Android. The iOS widgets are not built yet.

**Choice:** `modules/widget`, a small Kotlin module that draws ten home screen widgets itself, with no added libraries. They come in two families that show the same things: one in big words, one with the worm from the logo. Each has its own entry in the phone's list of widgets, so people choose by looking and there is no setting to find.

**How it works**

- After every change, `widgetPlan.ts` hands over the tasks of the next two weeks, the inbox and the words to use.
- `Moment.kt` picks what is on, what comes next and what is free. Time taken by the phone's calendar isn't free (see [decision 6](0006-phone-calendar.md)). A `…Face.kt` file draws each widget from that, and `Kind.kt` lists them.
- **Pictures, not views.** Android lets a widget use only a few kinds of view and none of an app's fonts. So each widget is drawn at its exact size with our own font, and rearranges itself when it is resized.
- **Three layers.** The surface and the ink are drawn without colour, and Android colours them for light or dark, so that change needs no redraw. The app hands over both halves of the chosen theme with the plan. Before Android 12 a widget can only be given one half at a time, so there the switch shows at the next drawing. The third layer has the task colours.
- **Buttons work with the app closed.** Invisible buttons lie over the drawn ones. A tap is added to a list, the widgets and reminders follow at once, and the app saves the list when it next runs. Each entry says what should be true, such as "done", so saving one twice does no harm.
- **Time passing.** An alarm redraws them every minute while a task is on or ahead, and every ten minutes otherwise. It never wakes the phone: with the screen off it waits until the screen is on. With no widget placed there is no alarm.

**Why not a library** (checked on this date)

- `expo-widgets` 58 supports Android, and lets widgets be written in TypeScript. It starts a second JavaScript engine to draw them and adds Expo UI, Glance and WorkManager. Nothing in its Android code redraws a widget as time passes, so we would still write that part. Worth another look for iOS.
- `react-native-android-widget` 0.26 draws the widget as a picture from JavaScript run in the background, and adds WorkManager and an SVG library.

**Cost**

- The rules for "now" and for reminders exist in Kotlin as well as TypeScript, because a tap has to work while the app is closed. `MomentTest.kt` covers the Kotlin side. Change both together.
- A screen reader gets one description for the whole widget, plus one for each button, because the text is part of a picture.
- Android limits the memory for a widget's pictures. Very large ones are drawn a little less sharp to stay below it.
- The colours in `values/colors.xml` repeat a few from the Daystrip theme, for widgets drawn before the app was opened. The icons come with the plan as drawings, so a new one needs no change here.
- The pictures in the phone's list of widgets (`preview_….png`) are saved drawings. Replace them when a widget's look changes.
- After two weeks without opening the app, the widgets ask to be opened.
- The names in the phone's list are Android resources, not in `src/strings`.
- The provider classes in `Kind.kt` can't be renamed once released, or widgets already placed would disappear.
