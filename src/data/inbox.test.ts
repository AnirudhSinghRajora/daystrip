/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type InboxTask, planned, unplanned } from '../domain/inbox.ts';
import { migrate, migrations } from './migrations.ts';
import { createTaskStore } from './taskStore.ts';
import { testDatabase } from './testDatabase.ts';

const today = '2026-12-26';
const bank: InboxTask = {
  id: 'a',
  title: 'Call the bank',
  icon: 'call',
  color: 'rose',
  duration: 20,
  remind: 5,
  note: 'Ask about fees',
  steps: [{ title: 'Find the number', done: true }],
  added: 1000,
};
const bike: InboxTask = { ...bank, id: 'b', title: 'Fix the bike', remind: null, added: 2000 };

function openStore(...items: InboxTask[]) {
  const db = testDatabase();
  migrate(db);
  const store = createTaskStore(db);
  for (const item of items) store.keep(item);
  return { db, store };
}

test('the inbox keeps everything about a task, newest first', () => {
  const { store } = openStore(bank, bike);
  assert.deepEqual(store.inbox(), [bike, bank]);
});

test('changing a waiting task keeps its place', () => {
  const { store } = openStore(bank, bike);
  store.keep({ ...bank, title: 'Visit the bank' });
  assert.deepEqual(
    store.inbox().map((item) => item.title),
    ['Fix the bike', 'Visit the bank'],
  );
});

test('waiting tasks are on no day and have no reminders', () => {
  const { store } = openStore(bank);
  assert.deepEqual(store.tasksOn(today), []);
  assert.equal(store.daysFrom(today, today).size, 0);
});

test('planning a task takes it out of the inbox, and undoing puts it back as it was', () => {
  const { store } = openStore(bank, bike);
  const task = planned(bank, 600);
  store.plan(today, task);
  assert.deepEqual(store.inbox(), [bike]);
  assert.deepEqual(store.tasksOn(today), [task]);
  store.unplan(bank);
  assert.deepEqual(store.inbox(), [bike, bank]);
  assert.deepEqual(store.tasksOn(today), []);
});

test('a planned task can go back to the inbox', () => {
  const { store } = openStore();
  const task = planned(bank, 600);
  store.save(today, [task, { ...task, id: 'other' }]);
  store.unplan(unplanned(task, 3000));
  assert.deepEqual(store.inbox(), [{ ...bank, added: 3000 }]);
  assert.deepEqual(
    store.tasksOn(today).map(({ id }) => id),
    ['other'],
  );
});

test('a task that cannot be planned stays in the inbox', () => {
  const { store } = openStore(bank);
  assert.throws(() => store.plan(today, planned(bank, 12.5)));
  assert.deepEqual(store.inbox(), [bank]);
});

test('dropping a waiting task leaves the others', () => {
  const { store } = openStore(bank, bike);
  store.drop(bank.id);
  assert.deepEqual(store.inbox(), [bike]);
});

test('an app from before the inbox opens with its tasks and an empty inbox', () => {
  const db = testDatabase();
  migrate(db, migrations.slice(0, 3));
  db.exec(`INSERT INTO tasks (id, date, title, icon, color, start, duration, done, remind)
    VALUES ('a', '${today}', 'Call the bank', 'call', 'rose', 600, 15, 0, 5)`);
  migrate(db);
  const store = createTaskStore(db);
  assert.deepEqual(
    store.tasksOn(today).map(({ title }) => title),
    ['Call the bank'],
  );
  assert.deepEqual(store.inbox(), []);
});
