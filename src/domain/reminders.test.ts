/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { remindersFor } from './reminders.ts';
import type { Task } from './task.ts';

const lunch: Task = {
  id: 'a',
  title: 'Lunch',
  icon: 'meal',
  color: 'moss',
  start: 780,
  duration: 45,
  done: false,
  remind: 0,
  note: '',
  steps: [],
  routine: null,
};
const date = '2026-12-26';
const times = (task: Task) => remindersFor(date, [task]).map(({ at, until }) => [at, until]);

test('reminds at the start, for as long as the task lasts', () => {
  assert.deepEqual(times(lunch), [[780, 825]]);
});

test('an early reminder comes as well, and is useless once the task starts', () => {
  assert.deepEqual(times({ ...lunch, remind: 10 }), [
    [770, 780],
    [780, 825],
  ]);
});

test('an early reminder just after midnight belongs to the evening before', () => {
  assert.deepEqual(times({ ...lunch, start: 5, remind: 15 }), [
    [-10, 5],
    [5, 50],
  ]);
});

test('no reminder for finished tasks, or ones with reminders off', () => {
  assert.deepEqual(times({ ...lunch, done: true }), []);
  assert.deepEqual(times({ ...lunch, remind: null }), []);
});

test('moving a task makes a new reminder, renaming it does not', () => {
  const key = (task: Task, day = date) => remindersFor(day, [task])[0]?.key;
  assert.notEqual(key(lunch), key({ ...lunch, start: 785 }));
  assert.notEqual(key(lunch), key(lunch, '2026-12-27'));
  assert.equal(key(lunch), key({ ...lunch, title: 'Late lunch' }));
});
