# Daystrip

![Daystrip. Plan your day visually. Offline, no account.](design/logo/readme-header.svg)

Plan your day visually, offline, with no account and no subscription.

Daystrip shows your day as a timeline of coloured blocks, where a block's height is how long it takes. It's being built for Android and iOS.

**Status:** early prototype. There is nothing to install yet.

- [Contributing](CONTRIBUTING.md): how we work and the rules every change follows
- [Architecture](docs/ARCHITECTURE.md): how the code is organised
- [Backup format](docs/BACKUP_FORMAT.md): what is in a backup file
- [Decisions](docs/decisions/): why big choices were made
- [Publishing](docs/PUBLISHING.md): what each store needs, and when we'll do it

## Building it

You need Node 22.18 or later, JDK 17 and the Android SDK, with `JAVA_HOME` and `ANDROID_HOME` set.

```bash
npm ci
npm run check
npx expo prebuild --platform android
cd android && ./gradlew :app:assembleRelease
```

The APK is written to `android/app/build/outputs/apk/release/`. It's signed with a debug key, so it's only for testing. If your computer has 16 GB of memory or less, add `--max-workers=4`.
