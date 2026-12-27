/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays } from './day.ts';
import { nextDay, occursOn, type Repeat, type Routine, sameRepeat, taskFor } from './routine.ts';

// 26 December 2026 is a Saturday.
const saturday = '2026-12-26';
const routine: Routine = {
  id: 'r',
  title: 'Stretch',
  icon: 'exercise',
  color: 'moss',
  start: 420,
  duration: 15,
  remind: 0,
  note: 'Bring water',
  steps: [{ title: 'Warm up', done: true }],
  repeat: { every: 1 },
  from: saturday,
  until: null,
};
const days = (repeat: Repeat, count: number, part: Partial<Routine> = {}) =>
  Array.from({ length: count }, (_, index) => addDays(saturday, index)).filter((date) =>
    occursOn({ ...routine, repeat, ...part }, date),
  );

test('every day, starting on its first day', () => {
  assert.equal(days({ every: 1 }, 400).length, 400);
  assert.equal(occursOn(routine, '2026-12-25'), false);
});

test('every few days counts from the first day, across a new year', () => {
  assert.deepEqual(days({ every: 3 }, 10), [saturday, '2026-12-29', '2027-01-01', '2027-01-04']);
});

test('chosen weekdays', () => {
  assert.deepEqual(days({ weekdays: [1, 3] }, 9), ['2026-12-28', '2026-12-30']);
});

test('stops after its last day', () => {
  assert.deepEqual(days({ every: 1 }, 9, { until: '2026-12-27' }), [saturday, '2026-12-27']);
});

test('keeps its days in places where the clocks change', () => {
  const zone = process.env.TZ;
  try {
    for (const name of ['America/New_York', 'Asia/Kolkata', 'America/Santiago']) {
      process.env.TZ = name;
      const found = days({ every: 2 }, 730);
      assert.equal(found.length, 365, name);
      assert.ok(found.every((date, index) => date === addDays(saturday, index * 2)));
    }
  } finally {
    if (zone === undefined) delete process.env.TZ;
    else process.env.TZ = zone;
  }
});

test('finds the next day it falls on', () => {
  const weekly = { ...routine, repeat: { weekdays: [1] } } satisfies Routine;
  assert.equal(nextDay(weekly, saturday), '2026-12-28');
  assert.equal(nextDay(weekly, '2026-12-01'), '2026-12-28');
  assert.equal(nextDay({ ...routine, repeat: { every: 5 } }, '2026-12-27'), '2026-12-31');
  assert.equal(nextDay({ ...weekly, until: saturday }, saturday), null);
});

test('makes the same unfinished task for a day every time', () => {
  const task = taskFor(routine, saturday);
  assert.deepEqual(task, taskFor(routine, saturday));
  assert.notEqual(task.id, taskFor(routine, '2026-12-27').id);
  assert.equal(task.done, false);
  assert.equal(task.note, 'Bring water');
  assert.deepEqual(task.steps, [{ title: 'Warm up', done: false }]);
  assert.deepEqual(task.routine, { id: 'r', date: saturday });
  assert.ok(!('repeat' in task));
});

test('compares rules by what they mean', () => {
  assert.ok(sameRepeat({ weekdays: [1, 3] }, { weekdays: [3, 1] }));
  assert.ok(!sameRepeat({ weekdays: [1, 3] }, { weekdays: [1] }));
  assert.ok(!sameRepeat({ every: 1 }, { every: 2 }));
  assert.ok(!sameRepeat({ every: 1 }, null));
  assert.ok(sameRepeat(null, null));
});
