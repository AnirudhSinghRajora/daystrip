# Contributing to Daystrip

These rules apply to everyone, including the maintainer and any AI tools they use.

## How a change happens

1. **Agree on it first.** For a new screen or interaction, settle how it looks and moves before writing the real code. For a bug, describe how to reproduce it.
2. **One thing per branch.** Name it `feature/…`, `fix/…`, `docs/…` or `prototype/…`. If the description needs "and", split it.
3. **Try it on a real phone.** An emulator can't show whether a drag feels right.
4. **Run `npm run check`.** It must pass before merging.
5. **Get it reviewed.** Include a screenshot or short clip for anything visible.

New here? Issues marked [good first issue](https://github.com/AnirudhSinghRajora/daystrip/labels/good%20first%20issue) are a gentle start, and [Discussions](https://github.com/AnirudhSinghRajora/daystrip/discussions) is the place for questions. Please read the [code of conduct](CODE_OF_CONDUCT.md).

`main` always builds. Prototype branches exist to answer a question and are never merged. If the answer is yes, the idea is rebuilt in small changes that follow these rules.

## Code

- **Keep layers separate.** `src/domain` is plain TypeScript with no React or native imports. Screens never touch storage directly. See [Architecture](docs/ARCHITECTURE.md).
- **One job per file.** Past about 250 lines, look for a split.
- **Comments explain why,** not what.
- **Text people see must be translatable.** Don't write it straight into components.
- **Dependencies need a reason.** Say what it saves, its licence, its size and whether F-Droid allows it. No Google Play Services, Firebase, ads or tracking.
- **Record borrowed assets** and their licences in `ASSETS.md`.

## Tests

Time, repeating tasks, reminders and backups always need tests, because their bugs are easy to miss by tapping around. A bug fix comes with a test that failed before it, unless that isn't practical. Say so if it isn't.

## Interface

Every screen must:

- work in light and dark themes
- take colours, type and motion from `src/ui/theme.ts`, and look right in every theme
- stay usable with large text, a screen reader and reduced motion
- offer another way to do anything that needs a drag
- never rely on colour alone
- stay smooth on a real phone, in a release build

To add a theme, copy a file in `src/ui/themes`, add its name to `THEME_NAMES` in `src/domain/settings.ts` and follow the type errors. The tests check that everything on it can be read. If the colours come from another project, add it to `ASSETS.md`.

A new setting needs a reason: people should want both choices, and the default should suit most of them.

## Done means

- [ ] It does one thing, and that thing was agreed
- [ ] `npm run check` passes
- [ ] It was tried on a phone, and the description says which one
- [ ] It meets the interface rules above
- [ ] Docs are updated if behaviour, setup or the data format changed
- [ ] Anything people will notice is in `CHANGELOG.md`, under “Not released yet”

## Decisions

Write big or hard-to-reverse choices in [`docs/decisions`](docs/decisions/): the choice, the reason and the cost. Half a page is plenty.

## AI tools

They're welcome, and the bar is the same. Whoever opens the change must understand it, have tested it and be able to explain it in review.

## Licence of your work

You keep the rights to what you write. By contributing, you:

- confirm that it's yours to give, and license it under [GPL-3.0](LICENSE) like the rest of Daystrip
- also allow the maintainer to publish Daystrip, with your work in it, through app stores whose own terms don't fit the GPL, such as Apple's

The second point is there so an iPhone version stays possible. The source stays under GPL-3.0 either way.
