# 3. Reminders on Android use our own alarm module

Date: 26 December 2026. Status: accepted for Android. iOS reminders are not built yet.

## Decision

`modules/reminders` is a small Kotlin module that sets alarms with Android's `AlarmManager` and shows the notifications itself.

- The app hands over the full list of upcoming reminders after every change. Kotlin keeps its own copy, because it must work while the app is closed.
- Reminders are kept as a date and wall-clock minutes. They become a moment in time only when an alarm is set, so 7:00 stays 7:00 after a flight or a clock change.
- `Plan.kt` makes every decision about time and has no Android code, so it has unit tests.
- Only the next 64 reminders have alarms. Each one that fires sets the next ones again.
- Alarms are set again after a restart, an app update, or a change of clock, time zone or permission.
- A reminder missed while the phone was off still shows if its task is still on. After that it is dropped, not piled up.
- What a reminder looks like is [decision 8](0008-how-reminders-look.md).

## Why

- `expo-notifications` brings in Firebase, which F-Droid doesn't accept.
- Inexact alarms can come up to an hour late, and later still in battery saver.

## Permissions

| Permission               | Android      | How it is given                                         |
| ------------------------ | ------------ | ------------------------------------------------------- |
| `POST_NOTIFICATIONS`     | 13 and later | We ask after the first task with a reminder is added    |
| `USE_EXACT_ALARM`        | 13 and later | On install. Google Play limits it to apps that need it. |
| `SCHEDULE_EXACT_ALARM`   | 12           | Starts on, and people can turn it off                   |
| `RECEIVE_BOOT_COMPLETED` | All          | On install                                              |

If Google Play turns down `USE_EXACT_ALARM`, use `SCHEDULE_EXACT_ALARM` on every version. People then have to allow it in settings on Android 14 and later. The code already copes with it being off.

## Known limits

- Repeating tasks have reminders for the next 60 days, and at most 400 reminders are handed over. Opening the app starts both over, so they only run out if it stays closed for that long.
- Force-stopping an app in Android's settings removes its alarms until it is opened again. No app can avoid that.
- Many phone makers stop background apps beyond what Android does. We can't read their settings, and a list of brands would never be complete. So the reminders panel gives every phone the same advice until its battery use is unrestricted, and has a test button.
- With Autostart at its default on a Xiaomi 2311DRK48I (Android 16), the phone blocked `SystemReceiver` after an app update. The alarms survived the update. A restart clears them, so there they would stay lost until the app is opened. Not yet tried with a real restart, or with Autostart on.

## Checked on that phone

On 26 December 2026, while charging: two reminders with the screen off came within 0.3 seconds of their minute. One with the app's process killed and the phone locked came after 0.75 seconds. Hours of sleep on battery are not tested yet.

## Sources

- [Schedule alarms](https://developer.android.com/develop/background-work/services/alarms)
- [Exact alarms on Android 14](https://developer.android.com/about/versions/14/changes/schedule-exact-alarms)
- [Notification permission](https://developer.android.com/develop/ui/views/notifications/notification-permission)
- [Google Play's exact alarm policy](https://support.google.com/googleplay/android-developer/answer/16558241)
