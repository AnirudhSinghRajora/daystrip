#!/usr/bin/env node
// Fails when the places that name the current version disagree. Part of `npm run check`.

import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');

const { version, android } = JSON.parse(read('app.json')).expo;
const listing = `fastlane/metadata/android/en-US/changelogs/${android.versionCode}.txt`;
const released = read('CHANGELOG.md').match(/^## (\d+\.\d+\.\d+)/m)?.[1];

const problems = [
  JSON.parse(read('package.json')).version !== version && `package.json isn't at ${version}`,
  JSON.parse(read('package-lock.json')).version !== version &&
    `package-lock.json isn't at ${version}`,
  released !== version && `the newest version in CHANGELOG.md is ${released}, not ${version}`,
  !existsSync(new URL(listing, root)) && `${listing} is missing`,
  existsSync(new URL(listing, root)) &&
    read(listing).length > 500 &&
    `${listing} is over 500 characters`,
].filter(Boolean);

for (const problem of problems) console.error(`Version ${version} in app.json, but ${problem}.`);
if (problems.length > 0) process.exit(1);
