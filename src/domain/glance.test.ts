/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Glance, glancesFrom } from './glance.ts';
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

const sunday = '2026-12-27';
const monday = '2026-12-28';

/** Such as "600 study > lunch", or "0 - > tomorrow run". */
const read = ({ at, current, ahead }: Glance) =>
  `${at} ${current?.id ?? '-'} > ${ahead.map(({ task, tomorrow }) => (tomorrow ? `tomorrow ${task.id}` : task.id)).join(', ')}`.trim();

const today = (tasks: Task[], tomorrow: Task[] = []) =>
  glancesFrom(
    new Map([
      [sunday, tasks],
      [monday, tomorrow],
    ]),
    sunday,
    1,
  ).map(read);

test('it changes when a task starts and when it ends', () => {
  assert.deepEqual(today([make('study', 600, 60), make('lunch', 720, 30)]), [
    '0 - > study, lunch',
    '600 study > lunch',
    '660 - > lunch',
    '720 lunch >',
    '750 - >',
  ]);
});

test('tasks that touch go straight from one to the other', () => {
  assert.deepEqual(today([make('a', 600, 30), make('b', 630, 30)]), [
    '0 - > a, b',
    '600 a > b',
    '630 b >',
    '660 - >',
  ]);
});

test('of overlapping tasks it shows the one that began last, then goes back to the other', () => {
  assert.deepEqual(today([make('long', 600, 120), make('short', 630, 30)]), [
    '0 - > long, short',
    '600 long > short',
    '630 short >',
    '660 long >',
    '720 - >',
  ]);
});

test('finished tasks are left out, and an unfinished one that has passed is not brought up', () => {
  assert.deepEqual(today([make('done', 600, 60, true), make('missed', 300, 30)]), [
    '0 - > missed',
    '300 missed >',
    '330 - >',
  ]);
});

test('once nothing is left today, it looks at tomorrow', () => {
  assert.deepEqual(
    today([make('dinner', 1140, 60)], [make('late', 900, 30), make('run', 420, 30)]),
    ['0 - > dinner', '1140 dinner > tomorrow run', '1200 - > tomorrow run'],
  );
});

test('a task that runs to midnight has no glance after it that day', () => {
  assert.deepEqual(today([make('film', 1380, 60)]), ['0 - > film', '1380 film >']);
});

test('every day starts with its own glance, even an empty one', () => {
  const glances = glancesFrom(new Map([[monday, [make('run', 420, 30)]]]), sunday, 3);
  assert.deepEqual(
    glances.map((glance) => `${glance.date} ${read(glance)} ${glance.planned}`),
    [
      '2026-12-27 0 - > tomorrow run false',
      '2026-12-28 0 - > run true',
      '2026-12-28 420 run > true',
      '2026-12-28 450 - > true',
      '2026-12-29 0 - > false',
    ],
  );
});
