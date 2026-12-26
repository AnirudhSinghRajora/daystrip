# Contributing to Daystrip

These rules apply to everyone, including the maintainer and any AI tools they use.

## How a change happens

1. **Agree on it first.** For a new screen or interaction, settle how it looks and moves before writing the real code. For a bug, describe how to reproduce it.
2. **One thing per branch.** Name it `feature/…`, `fix/…`, `docs/…` or `prototype/…`. If the description needs "and", split it.
3. **Try it on a real phone.** An emulator can't show whether a drag feels right.
4. **Run `npm run check`.** It must pass before merging.
5. **Get it reviewed.** Include a screenshot or short clip for anything visible.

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
- take colours, type and motion from `src/ui/theme.ts`
- stay usable with large text, a screen reader and reduced motion
- offer another way to do anything that needs a drag
- never rely on colour alone
- stay smooth on a real phone, in a release build

## Done means

- [ ] It does one thing, and that thing was agreed
- [ ] `npm run check` passes
- [ ] It was tried on a phone, and the description says which one
- [ ] It meets the interface rules above
- [ ] Docs are updated if behaviour, setup or the data format changed

## Decisions

Write big or hard-to-reverse choices in [`docs/decisions`](docs/decisions/): the choice, the reason and the cost. Half a page is plenty.

## AI tools

They're welcome, and the bar is the same. Whoever opens the change must understand it, have tested it and be able to explain it in review.
