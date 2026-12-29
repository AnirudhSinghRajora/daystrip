<div align="center">

<img src="design/logo/readme-header.svg" alt="Daystrip. Plan your day visually. Offline, no account." width="100%">

**A free, open source visual day planner for Android.**<br>
See your day as a timeline of coloured blocks, not another to-do list.

[![Latest version](https://img.shields.io/github/v/release/AnirudhSinghRajora/daystrip?label=version&color=F6BC3B)](https://github.com/AnirudhSinghRajora/daystrip/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/AnirudhSinghRajora/daystrip/total?color=4FC3B5)](https://github.com/AnirudhSinghRajora/daystrip/releases)
[![Checks](https://img.shields.io/github/actions/workflow/status/AnirudhSinghRajora/daystrip/check.yml?branch=main&label=checks)](https://github.com/AnirudhSinghRajora/daystrip/actions/workflows/check.yml)
[![Licence: GPL-3.0](https://img.shields.io/badge/licence-GPL--3.0-7CBDF5)](LICENSE)
![Android 8 or later](https://img.shields.io/badge/Android-8%20or%20later-8ACC85)

### [⬇ Download for Android](https://github.com/AnirudhSinghRajora/daystrip/releases/latest)

[How to install](#install) · [First steps](#first-steps) · [Roadmap](docs/ROADMAP.md) · [Questions](#questions) · [Contribute](#contribute)

<img src="docs/images/day.png" width="24%" alt="A day in the dark theme: coloured blocks on a timeline, with a line at the current time"> <img src="docs/images/icons.png" width="24%" alt="Choosing an icon for “Football with Sam”: rows of sport icons, with the football selected"> <img src="docs/images/focus.png" width="24%" alt="The focus view: Bake bread, 34 minutes left, with its steps"> <img src="docs/images/day-light.png" width="24%" alt="The same day in the light theme">

</div>

## Why Daystrip

A to-do list tells you _what_. It doesn't tell you that the list needs eleven hours and you have four.

In Daystrip, **a block is as tall as the task is long**. You can see what fits, where the gaps are and how much of the day is left, without doing the maths.

- **It's yours.** No account, no subscription, no ads, no tracking. The app isn't even able to connect to the internet.
- **It's forgiving.** Didn't get to something? Drag it to later. Nothing turns red, and there are no streaks to lose.
- **It's quick.** The app opens on today, and adding a task takes a few seconds.
- **It's made with care.** Everything you drag follows your finger, and finishing a task feels good.

If you like visual planners such as Tiimo or Structured but want one that's free, open and offline, this is for you. People who find it easier to _see_ time than to read it may like it too.

> [!NOTE]
> **This is an early version.** It's complete enough to plan your days with, but new. Save a [backup](#questions) now and then, and [tell us](https://github.com/AnirudhSinghRajora/daystrip/issues/new/choose) what breaks.

## What it does

|                        |                                                                                                                                                                                                            |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🗓️ **Timeline**        | Tap an empty time to add a task. Hold and drag to move it, or pull its edge to change how long it takes. Tasks at the same time sit side by side.                                                          |
| 🔁 **Repeating tasks** | Every day, on the weekdays you choose, or every few days. Change or skip one day without touching the rest.                                                                                                |
| 📥 **Inbox**           | For things without a time yet. Drag them onto your day when you're ready.                                                                                                                                  |
| 📅 **Your calendar**   | Events from your phone's calendar sit beside your tasks, if you turn it on. Daystrip only reads them.                                                                                                      |
| 🔔 **Reminders**       | At the start, and up to 30 minutes before, in three designs. Tap Done or get 10 more minutes without opening the app. They're set again after a restart, and stay at the right local time when you travel. |
| 🎯 **Focus view**      | The current task, its steps and the time left. Add five minutes when you need them.                                                                                                                        |
| 🧩 **Task icons**      | 372 to choose from, by group or by searching. A new task gets one that fits its name.                                                                                                                      |
| 📝 **Notes and steps** | Break a task into small parts and tick them off.                                                                                                                                                           |
| 📱 **Widgets**         | Ten of them, and they work without opening the app. See below.                                                                                                                                             |
| 💾 **Backup**          | Everything in one file, in a [documented format](docs/BACKUP_FORMAT.md).                                                                                                                                   |
| 🎨 **Themes**          | Eight of them, each light or dark, and the widgets follow. Settings change the timeline, sounds, vibration and more.                                                                                       |
| ♿ **For everyone**    | Large text, screen readers and reduced motion. Everything you can drag also has buttons.                                                                                                                   |

### Reminders you can act on

In your theme, with the task's own colour and icon, and buttons for when you're done or need a little longer. Choose the task's block, a strip of your day or a simple one.

<img src="docs/images/reminders.png" alt="The same reminder to cook dinner in three designs: a coloured block, a strip of the evening, and simple text" width="100%">

### Eight themes

Daystrip, High contrast, Catppuccin, Rosé Pine, Everforest, Nord, Gruvbox and Dracula. Each has a light and a dark half, and every one is tested so its text stays easy to read.

<img src="docs/images/themes.png" alt="The same day in four themes: Catppuccin dark, Rosé Pine light, Nord dark and Gruvbox light" width="100%">

### Ten home screen widgets

Two families that show the same things: one in **big words**, one with **the worm** that measures your time. They count down by themselves, and you can finish a task, add five minutes or fill free time right there.

<img src="docs/images/widgets.png" alt="All ten Daystrip widgets on one home screen" width="100%">

To add one, hold an empty spot on your home screen, choose **Widgets** and look for **Daystrip**.

## Install

You need a phone with **Android 8 or later** and a 64-bit processor, which almost every phone that runs it has.

1. On your phone, open the [latest version](https://github.com/AnirudhSinghRajora/daystrip/releases/latest) and tap the file ending in **`.apk`**.
2. Open the downloaded file. Android will ask whether your browser may install apps. Allow it, then go back.
3. Tap **Install**. Google Play Protect may say it doesn't know the app, because it doesn't come from the Play Store.

**To get updates automatically,** use [Obtainium](https://github.com/ImranR98/Obtainium), a free app that installs straight from GitHub. Add this address to it:

```
https://github.com/AnirudhSinghRajora/daystrip
```

New versions install over the old one and keep your tasks. F-Droid is [planned](docs/ROADMAP.md).

<details>
<summary><b>Check that your download is genuine</b></summary>
<br>

Each release lists the file's SHA-256 checksum. Every official version is also signed with the same key, and Android refuses an update signed with any other. The key's SHA-256 fingerprint is:

```
15:98:C8:EE:79:4E:FD:F1:9B:99:EE:F5:52:CF:CE:16:FE:1A:FC:DA:20:B2:41:EB:6C:8C:E1:14:0C:7C:64:43
```

</details>

## First steps

1. **Tap an empty time** on the timeline and type what you're doing. Daystrip picks an icon for you, and a tap on it lets you choose another.
2. **Choose how long it takes,** then tap **Add to day**.
3. **Hold a block and drag it** if plans change. Tap a block for exact times and small steps of five minutes.
4. **Tap the circle** when you're done.
5. **Open Settings** at the top, then **Reminders**, and send yourself a test reminder with the phone locked.

> [!IMPORTANT]
> **Reminders late or missing?** Many phones pause apps in the background to save battery. In Daystrip, open **Settings**, then **Reminders**, then **Open app settings**. Let Daystrip run without battery limits (often called **Unrestricted** or **No restrictions**), and turn on **auto-start** if your phone has it.

## Questions

<details>
<summary><b>Is it really free?</b></summary>
<br>
Yes, all of it. There is no paid version. Daystrip is under the GPL-3.0 licence, so nobody can turn it into a closed app.
</details>

<details>
<summary><b>Is there an iPhone version?</b></summary>
<br>
Not yet. The app is built so it can run on iPhone, but reminders and widgets need their own iPhone versions, and we have no iPhone to test on. <a href="https://github.com/AnirudhSinghRajora/daystrip/discussions">Help is welcome.</a>
</details>

<details>
<summary><b>Where are my tasks stored, and how do I move them to a new phone?</b></summary>
<br>
On your phone, and nowhere else. To move them, open <b>Settings</b>, then <b>Backup</b>, and tap <b>Save a backup</b>. Copy the file to the new phone and choose <b>Restore a backup</b> there. Your settings aren't in the file, so choose those again. Uninstalling the app deletes your tasks, so save a backup first.
</details>

<details>
<summary><b>Does it sync between devices or with my calendar?</b></summary>
<br>
It doesn't sync between devices yet. That is <a href="docs/ROADMAP.md">planned</a>, and will be optional. It can show your phone's calendar on the timeline, so you can plan around your events. It only reads them. Turn it on in <b>Settings</b>, then <b>Calendar</b>.
</details>

<details>
<summary><b>Which permissions does it use?</b></summary>
<br>
Notifications, exact alarms, starting after a restart, and vibration. Reading your calendar, if you turn that on. Never the internet. <a href="PRIVACY.md">The privacy page</a> explains each one.
</details>

## Contribute

You don't have to write code to help:

- ⭐ **Star the project,** so other people can find it.
- 🐛 **[Report a problem](https://github.com/AnirudhSinghRajora/daystrip/issues/new/choose)** or suggest an idea.
- 💬 **[Say how you use it](https://github.com/AnirudhSinghRajora/daystrip/discussions).** That shapes what comes next.
- 🌍 **Translate it.** All the app's text is in [one file](src/strings/en.ts).

If you do write code, start with [Contributing](CONTRIBUTING.md) and [Architecture](docs/ARCHITECTURE.md). Please open an issue before a big change, so we can agree on it first.

<details>
<summary><b>Build it yourself</b></summary>
<br>

You need Node 22.18 or later, JDK 17 and the Android SDK, with `JAVA_HOME` and `ANDROID_HOME` set.

```bash
git clone https://github.com/AnirudhSinghRajora/daystrip.git
cd daystrip
npm ci
npm run check
npx expo prebuild --platform android
cd android && ./gradlew :app:assembleRelease
```

The APK is written to `android/app/build/outputs/apk/release/`. It's signed with a test key, so it can't be installed over an official version. If your computer has 16 GB of memory or less, add `--max-workers=4`.

</details>

**Built with** React Native, Expo, Reanimated and TypeScript, with small Kotlin modules for reminders and widgets. The reasons are written down in [decisions](docs/decisions/).

## Licence

Daystrip is free software under the [GNU General Public License v3.0](LICENSE). Fonts, icons and theme colours made by others are listed in [ASSETS.md](ASSETS.md).

Daystrip isn't connected to Tiimo or Structured. Those names belong to their owners.
