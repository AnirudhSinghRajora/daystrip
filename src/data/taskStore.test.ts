/// <reference types="node" />
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import type { Task } from '../domain/task.ts';
import { migrate } from './migrations.ts';
import { createTaskStore } from './taskStore.ts';
import { testDatabase } from './testDatabase.ts';

const lunch: Task = {
  id: 'a',
  title: "Lunch at Zoë's 🍜",
  icon: 'meal',
  color: 'moss',
  start: 780,
  duration: 45,
  done: false,
  remind: 0,
  note: 'Zoë\'s treat\nBring "cash"',
  steps: [
    { title: 'Book a table 🍜', done: true },
    { title: "Ask Sam's sister", done: false },
  ],
  routine: null,
};
const today = '2026-12-26';

function openStore(path?: string) {
  const db = testDatabase(path);
  migrate(db);
  return { db, store: createTaskStore(db) };
}

test('tasks are still there after closing and reopening', () => {
  const folder = mkdtempSync(join(tmpdir(), 'daystrip-'));
  try {
    const path = join(folder, 'tasks.db');
    const before = openStore(path);
    before.store.save(today, [lunch, { ...lunch, id: 'b', start: 0, done: true }]);
    before.db.close();
    const after = openStore(path);
    assert.deepEqual(after.store.tasksOn(today), [
      { ...lunch, id: 'b', start: 0, done: true },
      lunch,
    ]);
    after.db.close();
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test('saving a task again updates it', () => {
  const { store } = openStore();
  store.save(today, [lunch]);
  const changed = {
    ...lunch,
    start: 800,
    duration: 20,
    done: true,
    remind: null,
    note: '',
    steps: [],
  };
  store.save(today, [changed]);
  assert.deepEqual(store.tasksOn(today), [changed]);
});

test('saving a task on another day moves it there', () => {
  const { store } = openStore();
  store.save(today, [lunch]);
  store.save('2026-12-27', [lunch]);
  assert.deepEqual(store.tasksOn(today), []);
  assert.deepEqual(store.tasksOn('2026-12-27'), [lunch]);
});

test('removing a task leaves the others', () => {
  const { store } = openStore();
  const other = { ...lunch, id: 'b' };
  store.save(today, [lunch, other]);
  store.remove([lunch]);
  assert.deepEqual(store.tasksOn(today), [other]);
});

test('each day has its own tasks', () => {
  const { store } = openStore();
  store.save(today, [lunch]);
  store.save('2026-12-27', [{ ...lunch, id: 'b' }]);
  assert.deepEqual(store.tasksOn(today), [lunch]);
  assert.deepEqual(store.tasksOn('2026-12-28'), []);
});

test('finds every day from a date on', () => {
  const { store } = openStore();
  const [early, late] = [{ ...lunch, id: 'b', start: 60, remind: 10 }, lunch];
  store.save('2026-12-25', [{ ...lunch, id: 'old' }]);
  store.save('2027-01-02', [{ ...lunch, id: 'c' }]);
  store.save(today, [late, early]);
  assert.deepEqual(
    [...store.daysFrom(today, today)],
    [
      [today, [early, late]],
      ['2027-01-02', [{ ...lunch, id: 'c' }]],
    ],
  );
});

test('if one task of several cannot be saved, none are', () => {
  const { store } = openStore();
  const broken = { ...lunch, id: 'b', start: 12.5 };
  assert.throws(() => store.save(today, [lunch, broken]));
  assert.deepEqual(store.tasksOn(today), []);
});

test('a task with an icon or colour we do not know still shows', () => {
  const { db, store } = openStore();
  store.save(today, [lunch]);
  db.exec("UPDATE tasks SET icon = 'spaceship', color = 'plaid'");
  assert.deepEqual(store.tasksOn(today), [{ ...lunch, icon: 'circle', color: 'marigold' }]);
});
