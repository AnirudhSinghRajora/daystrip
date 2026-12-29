# Backup format

A Daystrip backup is one JSON file in UTF-8 with everything the app has saved. It isn't encrypted, so anyone who can open the file can read it. The code is in `src/data/backup.ts`.

```json
{
  "app": "daystrip",
  "format": 1,
  "saved": "2026-12-26",
  "tasks": [
    {
      "id": "a1",
      "date": "2026-12-27",
      "start": "07:30",
      "duration": 45,
      "title": "Breakfast",
      "icon": "meal",
      "color": "moss",
      "done": false,
      "remind": 10,
      "note": "Use up the bananas",
      "steps": [{ "title": "Make porridge", "done": true }, { "title": "Wash up", "done": false }],
      "routine": null
    }
  ],
  "routines": [
    {
      "id": "b2",
      "start": "18:00",
      "duration": 60,
      "title": "Gym",
      "icon": "exercise",
      "color": "sky",
      "remind": null,
      "note": "",
      "steps": [],
      "weekdays": ["mon", "thu"],
      "from": "2026-12-27",
      "until": null,
      "except": ["2026-12-31"]
    }
  ],
  "inbox": [
    {
      "id": "c3",
      "title": "Renew passport",
      "duration": 30,
      "icon": "circle",
      "color": "coral",
      "remind": null,
      "note": "",
      "steps": [],
      "added": 1798300000000
    }
  ]
}
```

## Fields

Dates are `YYYY-MM-DD` and times are `HH:MM` on a 24-hour clock. Both are the user's own clock, with no time zone. Durations and reminders are whole minutes.

| Field               | Where    | Meaning                                                                                 | If left out         |
| ------------------- | -------- | --------------------------------------------------------------------------------------- | ------------------- |
| `id`                | All      | Any text, used once in its list                                                         | Refused             |
| `title`             | All      | Any text                                                                                | Refused             |
| `duration`          | All      | 1 to 1440                                                                               | Refused             |
| `icon`              | All      | A name from `src/domain/icons.ts`                                                       | `circle`            |
| `color`             | All      | A name from `src/domain/task.ts`                                                        | The first one there |
| `remind`            | All      | Minutes before the start, `0` for only at the start, `null` for none                    | `null`              |
| `note`              | All      | Any text                                                                                | Empty               |
| `steps`             | All      | A list of `{ "title", "done" }`, in order. A routine's days always start with none done | None                |
| `date`, `start`     | Tasks    | When it is planned                                                                      | Refused             |
| `done`              | Tasks    | `true` or `false`                                                                       | `false`             |
| `routine`           | Tasks    | The routine that made it and the day it was made for, as `{ "id", "date" }`             | `null`              |
| `start`, `from`     | Routines | The time, and the first day it can fall on                                              | Refused             |
| `every`, `weekdays` | Routines | Exactly one: every so many days counted from `from`, or a list of `sun` to `sat`        | Refused without one |
| `until`             | Routines | The last day it can fall on, or `null` if it goes on                                    | `null`              |
| `except`            | Routines | Days it leaves out, because that day was deleted or has a task of its own               | None                |
| `added`             | Inbox    | When it went in, in milliseconds since 1970. Only for their order.                      | `0`                 |

## Rules

- Restoring replaces everything in the app. It doesn't merge.
- The whole file is checked first. If any value is wrong, nothing is restored.
- Fields the app doesn't know are ignored. An unknown icon becomes `circle`, such as one from a newer version. An unknown colour becomes the first one.
- `format` goes up only when older versions couldn't read the file properly. They then say the backup is from a newer version. Newer versions must always read older formats.
