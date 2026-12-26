/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assignLanes, minutesAhead } from './layout.ts';

const span = (id: string, start: number, duration: number) => ({ id, start, duration });
const task = (id: string, start: number, duration: number, done = false) => ({
  ...span(id, start, duration),
  done,
});

test('separate and touching tasks keep full width', () => {
  const lanes = assignLanes([span('a', 540, 60), span('b', 600, 30)]);
  assert.deepEqual(lanes.get('a'), { lane: 0, lanes: 1, span: 1 });
  assert.deepEqual(lanes.get('b'), { lane: 0, lanes: 1, span: 1 });
});

test('overlapping tasks sit side by side and reuse free lanes', () => {
  const lanes = assignLanes([span('a', 540, 120), span('b', 560, 30), span('c', 600, 30)]);
  assert.deepEqual(lanes.get('a'), { lane: 0, lanes: 2, span: 1 });
  assert.deepEqual(lanes.get('b'), { lane: 1, lanes: 2, span: 1 });
  assert.deepEqual(lanes.get('c'), { lane: 1, lanes: 2, span: 1 });
});

test('a task widens into columns that are free beside it', () => {
  // Three at once early on, then d starts after b and c have ended.
  const lanes = assignLanes([
    span('a', 540, 180),
    span('b', 540, 30),
    span('c', 550, 30),
    span('d', 600, 60),
  ]);
  assert.deepEqual(lanes.get('c'), { lane: 2, lanes: 3, span: 1 });
  assert.deepEqual(lanes.get('d'), { lane: 1, lanes: 3, span: 2 });
  assert.equal(lanes.get('a')?.span, 1);
});

test('lanes do not depend on input order', () => {
  const spans = [span('a', 540, 60), span('b', 540, 60), span('c', 570, 60)];
  assert.deepEqual([...assignLanes(spans)], [...assignLanes([...spans].reverse())]);
});

test('time ahead counts only what is left, and overlaps once', () => {
  assert.equal(minutesAhead([task('a', 540, 60), task('b', 570, 60)], 0), 90);
  assert.equal(minutesAhead([task('a', 540, 60)], 570), 30);
  assert.equal(minutesAhead([task('a', 540, 120), task('b', 560, 20)], 0), 120);
});

test('time ahead ignores finished and past tasks', () => {
  assert.equal(minutesAhead([task('a', 540, 60, true), task('b', 300, 60)], 500), 0);
});
