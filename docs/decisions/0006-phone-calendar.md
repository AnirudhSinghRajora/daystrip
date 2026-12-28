# 6. Read the phone's calendar with our own small module

Date: 28 December 2026. Status: accepted.

**Choice:** `modules/calendar`, about 210 lines of Kotlin that ask Android for the events of the days around the one on screen. Events are shown on the timeline and never saved, changed or sent anywhere.

**Why**

- It asks only for permission to read. `expo-calendar` 58 is made for changing calendars too, and its documentation shows no way to ask for reading alone.
- Android tells the module when a calendar changes, so a new event appears while the app is open. `expo-calendar` doesn't document that.
- Android works out repeating events itself, so we don't need our own calendar rules.

**How it behaves**

- The module gives moments in time. `src/domain/calendar.ts` turns them into minutes on the clock where the phone is now, with tests for time zones, midnight and clock changes. Android's own day and minute columns aren't used, because a "home time zone" set in a calendar app changes them.
- An event that covers the whole day is shown beside the day's summary, not as a block as tall as the day.
- Cancelled events and invitations that were declined are left out.
- Until someone chooses calendars in Daystrip, it shows the ones that are visible in their calendar app.
- That choice is kept in the module's own settings, not in the database or a backup, because a calendar's id means nothing on another phone.
- Widgets ask the module for today's busy time whenever they are drawn, so an event added while Daystrip is closed counts within minutes. If the calendar can't be read, they are drawn without it.
- A tap opens the event in the calendar app, which is the place to change it.

**Cost**

- iOS needs its own version. Until then the calendar is missing from the menu there.
- The rule for how much of a day an event takes exists in Kotlin too, in `Busy.kt`, because widgets work with the app closed. `BusyTest.kt` and `calendar.test.ts` check the same cases. Change both together.
