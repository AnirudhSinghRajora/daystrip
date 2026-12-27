# 4. Save and open files with our own small module

Date: 27 December 2026. Status: accepted.

**Choice:** `modules/files`, about 130 lines of Kotlin that open Android's own "save as" and "open" screens. Used for backups.

**Why**

- The person chooses the place, including cloud drives they have installed, and the app needs no storage permission.
- `expo-file-system` 58 can pick a file or folder but has no "save as" screen. It also adds storage and internet permissions, which we block.
- Sharing the file to another app was the other way, but not every phone offers "save to this phone" there.

**Cost**

- iOS needs its own version. Until then the backup button is hidden there.
- If Android closes the app while the save screen is open, the backup isn't written and an empty file can be left behind. The app says "Backup saved" only once the file is written, and refuses to restore an empty one.
