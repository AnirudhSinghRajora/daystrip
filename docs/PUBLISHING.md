# Publishing

What's required, and when we'll do it. Requirements were checked on 26 December 2026. Check them again before each step.

| When                          | What                                                             | Notes                                                                            |
| ----------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Before the repo is public     | `LICENSE`                                                        | GPL-3.0 is proposed. Settle App Store compatibility first.                       |
| Before the repo is public     | Automated checks on GitHub                                       | Standard runners are free for public repos. The Linux one has 4 cores and 16 GB. |
| Before the repo is public     | `SECURITY.md`, code of conduct, issue and pull request templates | Short files                                                                      |
| Before accepting outside code | Contributor terms                                                | openGym uses a signed agreement so it can stay in the app stores                 |
| With the backup feature       | `docs/DATA_FORMAT.md`                                            | The export format is a promise to users                                          |
| First public release          | Changelog, screenshots, privacy policy                           | The policy can say we collect nothing                                            |

## By store

| Store           | Needs                                                                                                                                                                             |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GitHub Releases | A signed APK. Keep the signing key backed up outside the repo.                                                                                                                    |
| F-Droid         | A free licence, a build from public source, and no Firebase, Play Services, ads or tracking                                                                                       |
| Google Play     | A privacy policy and the Data safety form, even when no data is collected. A personal account created after 13 November 2023 also needs 12 testers opted in for 14 days in a row. |
| App Store       | An Apple Developer membership, a privacy policy linked in the app and the store, and testing on a real iPhone                                                                     |

**Exact alarms:** Google Play limits `USE_EXACT_ALARM` to apps such as alarms, timers and calendars that show event notifications. Daystrip may qualify, but approval isn't certain. `SCHEDULE_EXACT_ALARM`, which the user grants, is the fallback.
