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
  remind: 0,
  note: '',
  steps: [],
  routine: null,
};

test('completing a task can be undone and leaves the others alone', () => {
  const other = { ...lunch, id: 'b' };
  const once = updateTasks([lunch, other], { type: 'toggleDone', id: 'a' });
  assert.deepEqual(once, [{ ...lunch, done: true }, other]);
  assert.deepEqual(updateTasks(once, { type: 'toggleDone', id: 'a' }), [lunch, other]);
});

test('editing changes only what was edited', () => {
  const done = { ...lunch, done: true };
  const changes = { start: 800, duration: 20, title: 'Late lunch' };
  assert.deepEqual(updateTasks([done], { type: 'edit', id: 'a', changes }), [
    { ...done, ...changes },
  ]);
});

test('deleting a task leaves the others', () => {
  const other = { ...lunch, id: 'b' };
  assert.deepEqual(updateTasks([lunch, other], { type: 'remove', id: 'a' }), [other]);
});

test('a new task starts unfinished', () => {
  const { id, done, routine, ...task } = lunch;
  assert.deepEqual(updateTasks([], { type: 'add', id, task }), [{ ...lunch, done, routine }]);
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
