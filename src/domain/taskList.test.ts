/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { en } from '../strings/en.ts';
import { guessIcon } from './guessIcon.ts';
import type { Task } from './task.ts';
import { updateTasks } from './taskList.ts';

const lunch: Task = {
  id: 'a',
  title: 'Lunch',
  icon: 'meal',
  color: 'moss',
  start: 780,
  duration: 45,
  done: false,
};

test('completing a task can be undone and leaves the others alone', () => {
  const other = { ...lunch, id: 'b' };
  const once = updateTasks([lunch, other], { type: 'toggleDone', id: 'a' });
  assert.deepEqual(once, [{ ...lunch, done: true }, other]);
  assert.deepEqual(updateTasks(once, { type: 'toggleDone', id: 'a' }), [lunch, other]);
});

test('rescheduling changes only the times', () => {
  const times = { start: 800, duration: 20 };
  const moved = updateTasks([lunch], { type: 'reschedule', id: 'a', times });
  assert.deepEqual(moved, [{ ...lunch, ...times }]);
});

test('a new task starts unfinished', () => {
  const { id, done, ...task } = lunch;
  assert.deepEqual(updateTasks([], { type: 'add', id, task }), [{ ...lunch, done }]);
});

test('guesses icons from whole words only', () => {
  assert.equal(guessIcon('Gym with Sam', en.iconKeywords), 'exercise');
  assert.equal(guessIcon('Buy a brunch gift', en.iconKeywords), 'shopping');
  assert.equal(guessIcon('Trunk repair', en.iconKeywords), 'circle');
  assert.equal(guessIcon('', en.iconKeywords), 'circle');
});

test('matches words in other scripts', () => {
  assert.equal(guessIcon('शाम की चाय', { coffee: ['चाय'] }), 'coffee');
});
