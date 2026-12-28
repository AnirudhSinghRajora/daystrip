# Publishing

## Versions

- The version is `MAJOR.MINOR.PATCH`. Before 1.0, a new goal from the [roadmap](ROADMAP.md) raises the middle number, and fixes raise the last one.
- Commits are pushed to `main` as they are finished. A version is released when its goal is met, or sooner if a fix shouldn't wait.
- Android compares `versionCode`, a plain number in `app.json` that goes up by one with every release.
- What people will notice goes into `CHANGELOG.md` with the change itself, under `## Not released yet`.

## Making a release

1. Set the new `version` in `app.json` and `package.json`, and raise `versionCode` in `app.json`. Run `npm install --package-lock-only`.
2. In `CHANGELOG.md`, turn “Not released yet” into the version and date. Add a short version of it, up to 500 characters, as `fastlane/metadata/android/en-US/changelogs/<versionCode>.txt`.
3. Run `npm run check`. It fails if these don't match.
4. Build with the release key, from `android/` after `npx expo prebuild --platform android`:

   ```bash
   ./gradlew :app:assembleRelease --max-workers=4 -PdaystripSigning=/path/to/signing.properties
   ```

5. Check the signature with `apksigner verify --print-certs`. It must match the fingerprint in [SECURITY.md](../SECURITY.md).
6. Install it **over the previous version** on a phone with tasks in it. Check that the tasks are still there, a test reminder arrives and a widget updates. Close it and open it a few times: it should take about a second or less.
7. Merge, tag it `v0.2.0`, push, and create the GitHub release with the APK named `Daystrip-0.2.0.apk` and its `.sha256` file.

## The signing key

Every update must be signed with the same key, or phones refuse it. The key and `signing.properties` are kept outside the repository, with a second copy somewhere safe. They never go to GitHub, not even as a secret, so releases are built on the maintainer's computer.

`signing.properties` holds `storeFile` (next to it), `keyAlias` and `password`. Without it, `plugins/withReleaseBuild.js` leaves the test key in place, so anyone can build the app.

## By store

Checked on 26 December 2026. Check again before each step.

| Store           | Needs                                                                                                                                                                             | State                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| GitHub Releases | A signed APK                                                                                                                                                                      | From 0.1.0                                |
| F-Droid         | A free licence, a build from public source, and no Firebase, Play Services, ads or tracking                                                                                       | Planned for 0.5. Texts are in `fastlane/` |
| Google Play     | A privacy policy and the Data safety form, even when no data is collected. A personal account created after 13 November 2023 also needs 12 testers opted in for 14 days in a row. | Not planned yet                           |
| App Store       | An Apple Developer membership, a privacy policy linked in the app and the store, and testing on a real iPhone                                                                     | Needs an iPhone version first             |

**Exact alarms:** Google Play limits `USE_EXACT_ALARM` to apps such as alarms, timers and calendars that show event notifications. Daystrip may qualify, but approval isn't certain. `SCHEDULE_EXACT_ALARM`, which the user grants, is the fallback.
