/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fitStart, minutesInto, nextFreeStart, startAt } from './schedule.ts';

const span = (start: number, duration: number) => ({ id: `${start}`, start, duration });

test('keeps a task inside the day', () => {
  assert.equal(fitStart(-15, 30), 0);
  assert.equal(fitStart(1430, 60), 1380);
});

test('a tap picks the quarter hour under the finger', () => {
  assert.equal(startAt(614), 600);
  assert.equal(startAt(1439), 1410);
});

test('suggests the next quarter hour on a free day', () => {
  assert.equal(nextFreeStart([], 541), 555);
  assert.equal(nextFreeStart([], 540), 540);
});

test('skips past tasks in the way, including overlapping ones', () => {
  assert.equal(nextFreeStart([span(540, 60), span(570, 50)], 541), 620);
});

test('uses a gap only if the task fits in it', () => {
  const tasks = [span(540, 60), span(615, 45), span(720, 30)];
  assert.equal(nextFreeStart(tasks, 540, 15), 600);
  assert.equal(nextFreeStart(tasks, 540, 30), 660);
});

test('ignores tasks that are already over', () => {
  assert.equal(nextFreeStart([span(300, 60)], 600), 600);
});

test('falls back to soon when the rest of the day is full, and never leaves the day', () => {
  assert.equal(nextFreeStart([span(600, 840)], 610), 615);
  assert.equal(nextFreeStart([], 1435), 1410);
});

test('only the current task has elapsed time', () => {
  assert.equal(minutesInto(span(540, 60), 555), 15);
  assert.equal(minutesInto(span(540, 60), 540), 0);
  assert.equal(minutesInto(span(540, 60), 600), 0);
  assert.equal(minutesInto(span(540, 60), 500), 0);
});
