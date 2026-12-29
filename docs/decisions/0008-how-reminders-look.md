# 8. Reminders are drawn by the widget module

Date: 29 December 2026. Status: accepted for Android.

## Decision

- There are three designs, chosen in Settings: the task's block (the default), a simple one in Android's own layout, and a strip of the next hours.
- `modules/reminders` still decides when a reminder comes, and shows it. `modules/widget` dresses it, through the small interface `ReminderDesign`.
- If the drawing fails, the reminder is shown plain. A missed reminder is worse than an ugly one.
- **Done** goes the same way as a tap on a widget, so it works with the app closed, and the widgets and other reminders follow.
- **10 more minutes** brings the same reminder back and leaves the task where it is. It isn't offered on an early reminder, because the one at the start follows anyway.
- A reminder gives times, never a countdown. It can wait for hours, and nothing on it may become wrong.

## Why

- The widget module already has the plan, the theme, the font and the icons. Handing all of that to a second module would mean keeping two copies in step.
- The widget module already uses the reminders module, so it can't be the other way round too. It hands itself over when the app's process starts, from a content provider, because Android runs those before any alarm.

## What Android decides

- Since Android 12, the phone draws the card, the small icon, the app's name and the buttons. Only the inside is ours, and at most 48 dp tall while folded.
- The phone also decides whether that card is light or dark. So words outside a coloured block are a stencil that the phone fills in.
- Nobody tells us how wide a notification is. The block's colour stretches, and the rest is drawn for a width that fits everywhere.

## Cost

- Three designs to check whenever Android or a phone maker changes notifications.

## Sources

- [Custom notifications](https://developer.android.com/develop/ui/views/notifications/custom-notification)
- [Changes in Android 12](https://developer.android.com/about/versions/12/behavior-changes-12#custom-notifications)
