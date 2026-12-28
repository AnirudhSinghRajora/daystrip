import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CHOICES,
  DEFAULTS,
  isDefault,
  readSettings,
  type Settings,
  writeSettings,
} from './settings.ts';

test('nothing saved yet means the defaults', () => {
  assert.deepEqual(readSettings(null), DEFAULTS);
});

test('every default is one of its own choices', () => {
  for (const key of Object.keys(DEFAULTS) as (keyof Settings)[]) {
    assert.ok((CHOICES[key] as readonly unknown[]).includes(DEFAULTS[key]), key);
  }
});

test('settings come back as they were saved', () => {
  const changed: Settings = {
    ...DEFAULTS,
    hourSize: 'roomy',
    exactTimes: false,
    usualLength: 45,
    usualReminder: null,
    timeUp: 'vibrate',
  };
  assert.deepEqual(readSettings(writeSettings(changed)), changed);
});

test('only what was changed is saved', () => {
  assert.equal(writeSettings(DEFAULTS), '{}');
  assert.equal(writeSettings({ ...DEFAULTS, hourLines: true }), '{"hourLines":true}');
});

test('a setting that makes no sense goes back to its default, and the rest stay', () => {
  const saved = JSON.stringify({
    hourSize: 'enormous',
    exactTimes: 'yes',
    usualLength: 7,
    hourLines: true,
    somethingNew: 1,
  });
  assert.deepEqual(readSettings(saved), { ...DEFAULTS, hourLines: true });
});

test('damaged settings never stop the app', () => {
  for (const text of ['', '{', 'null', '[]', '3', '"words"']) {
    assert.deepEqual(readSettings(text), DEFAULTS, text);
  }
});

test('knows when nothing was changed', () => {
  assert.equal(isDefault(DEFAULTS), true);
  assert.equal(isDefault({ ...DEFAULTS, confetti: false }), false);
});
