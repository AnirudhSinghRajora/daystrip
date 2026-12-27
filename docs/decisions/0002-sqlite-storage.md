# 2. Save tasks in SQLite

Date: 26 December 2026. Status: accepted.

**Choice:** one SQLite database on the phone, through `expo-sqlite`. Only `src/data` touches it.

**Why**

- Routines, reminders and the inbox will need to look tasks up by date, which SQLite does well.
- A change is saved fully or not at all, even if the app is killed.
- The format can be upgraded in numbered steps, and each step is tested.
- Node has SQLite built in, so the tests use a real database without a phone.

**How it works**

- Times are stored as a local date plus minutes since midnight.
- Reads and writes run at once instead of in the background. They are a few rows at a time, and a save took 1 to 8 ms on a Xiaomi 2311DRK48I in a development build. The app opens without a loading screen.
- If saving fails, the app says so. If the database can't be opened, the app explains that instead of showing an empty day.

**Cost**

- A slow query would freeze the app for a moment. Saving a backup reads everything, and with 5,600 tasks it took under 0.3 seconds on the same phone, so it runs at once too.
- Released steps can never be edited, only added to.

**Considered:** a JSON file, which has to be rewritten on every change and has no upgrade path of its own. MMKV, a fast key-value store, which can't search by date.
