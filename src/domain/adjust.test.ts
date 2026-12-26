/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dragFreely, dragInSteps, nudge } from './adjust.ts';

const lunch = { start: 780, duration: 45 };

test('moving keeps the length and lands on five minutes', () => {
  assert.deepEqual(dragInSteps(lunch, 'whole', 12), { start: 790, duration: 45 });
  assert.deepEqual(dragInSteps(lunch, 'whole', -13), { start: 765, duration: 45 });
  assert.deepEqual(dragInSteps(lunch, 'whole', 2), lunch);
});

test('moving stops at both ends of the day', () => {
  assert.deepEqual(dragInSteps(lunch, 'whole', -2000), { start: 0, duration: 45 });
  assert.deepEqual(dragInSteps(lunch, 'whole', 2000), { start: 1395, duration: 45 });
});

test('dragging one end leaves the other alone', () => {
  assert.deepEqual(dragInSteps(lunch, 'end', 16), { start: 780, duration: 60 });
  assert.deepEqual(dragInSteps(lunch, 'start', -16), { start: 765, duration: 60 });
});

test('a task cannot shrink away or turn inside out', () => {
  assert.deepEqual(dragInSteps(lunch, 'end', -500), { start: 780, duration: 5 });
  assert.deepEqual(dragInSteps(lunch, 'start', 500), { start: 820, duration: 5 });
  assert.deepEqual(dragInSteps(lunch, 'end', 2000), { start: 780, duration: 660 });
});

test('odd times snap to the ruler, and the still end keeps its odd time', () => {
  const odd = { start: 782, duration: 41 };
  assert.deepEqual(dragInSteps(odd, 'whole', 5), { start: 785, duration: 41 });
  assert.deepEqual(dragInSteps(odd, 'end', 1), { start: 782, duration: 43 });
});

test('follows the finger exactly between steps', () => {
  assert.deepEqual(dragFreely(lunch, 'whole', 1.5), { start: 781.5, duration: 45 });
});

test('buttons move one step and respect the same limits', () => {
  assert.deepEqual(nudge(lunch, 'earlier'), { start: 775, duration: 45 });
  assert.deepEqual(nudge(lunch, 'longer'), { start: 780, duration: 50 });
  assert.deepEqual(nudge({ start: 0, duration: 5 }, 'earlier'), { start: 0, duration: 5 });
  assert.deepEqual(nudge({ start: 0, duration: 5 }, 'shorter'), { start: 0, duration: 5 });
});
