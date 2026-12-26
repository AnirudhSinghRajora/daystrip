/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { minutesSinceMidnight, msUntilNextMinute, splitDuration } from './time.ts';

test('reads the wall clock', () => {
  assert.equal(minutesSinceMidnight(new Date(2026, 11, 26, 0, 0, 59)), 0);
  assert.equal(minutesSinceMidnight(new Date(2026, 11, 26, 23, 59)), 1439);
});

test('waits for the next whole minute, and never zero', () => {
  assert.equal(msUntilNextMinute(new Date(2026, 11, 26, 9, 30, 59, 750)), 250);
  assert.equal(msUntilNextMinute(new Date(2026, 11, 26, 9, 30)), 60_000);
});

test('splits durations into hours and minutes', () => {
  assert.deepEqual(splitDuration(95), { hours: 1, minutes: 35 });
  assert.deepEqual(splitDuration(45), { hours: 0, minutes: 45 });
});
