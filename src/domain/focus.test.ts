/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  currentTask,
  longerDuration,
  nextTask,
  secondsLeft,
  secondsSinceMidnight,
  shownSeconds,
} from './focus.ts';
import type { Task } from './task.ts';

const make = (id: string, start: number, duration: number, done = false): Task => ({
  id,
  title: id,
  icon: 'work',
  color: 'sky',
  start,
  duration,
  done,
  remind: null,
  note: '',
  steps: [],
  routine: null,
});
const study = make('study', 600, 60);

test('a task is current from its first minute until its end', () => {
  assert.equal(currentTask([study], 599), null);
  assert.equal(currentTask([study], 600), study);
  assert.equal(currentTask([study], 659), study);
  assert.equal(currentTask([study], 660), null);
});

test('a finished task is not current', () => {
  assert.equal(currentTask([{ ...study, done: true }], 620), null);
});

test('of overlapping tasks, the one that began last is current', () => {
  const call = make('call', 615, 30);
  assert.equal(currentTask([call, study], 620), call);
  assert.equal(currentTask([call, study], 650), study);
  const short = make('short', 600, 10);
  assert.equal(currentTask([study, short], 605), short);
});

test('the next task is unfinished and still to start', () => {
  const tasks = [
    make('late', 900, 30),
    make('done', 660, 30, true),
    make('soon', 700, 30),
    make('beside', 610, 30),
    study,
  ];
  assert.equal(nextTask(tasks, study, 620)?.id, 'soon');
  assert.equal(nextTask([study], study, 620), null);
  assert.equal(nextTask(tasks, study, 1000), null);
});

test('counts down the seconds, and stops at none', () => {
  const at = (hours: number, minutes: number, seconds: number) =>
    secondsLeft(study, secondsSinceMidnight(new Date(2026, 11, 27, hours, minutes, seconds)));
  assert.equal(at(10, 0, 0), 3600);
  assert.equal(at(10, 59, 30), 30);
  assert.equal(at(11, 0, 0), 0);
  assert.equal(at(15, 0, 0), 0);
  assert.equal(at(9, 0, 0), 3600);
});

test('shows whole minutes until the last one', () => {
  assert.equal(shownSeconds(3600), 3600);
  assert.equal(shownSeconds(3599), 3600);
  assert.equal(shownSeconds(61), 120);
  assert.equal(shownSeconds(60), 60);
  assert.equal(shownSeconds(59), 59);
  assert.equal(shownSeconds(0), 0);
});

test('a longer task grows from its end, or from now once that has passed', () => {
  assert.equal(longerDuration(study, 620), 65);
  assert.equal(longerDuration(study, 660), 65);
  assert.equal(longerDuration(study, 672), 77);
});

test('a longer task stops at midnight', () => {
  const late = make('late', 1410, 28);
  assert.equal(longerDuration(late, 1420), 30);
  const full = make('full', 1410, 30);
  assert.equal(longerDuration(full, 1420), 30);
});
