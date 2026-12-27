/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { InboxTask } from '../domain/inbox.ts';
import type { Routine } from '../domain/routine.ts';
import { migrate } from './migrations.ts';
import { createTaskStore } from './taskStore.ts';
import { testDatabase } from './testDatabase.ts';
import { applyWidgetActions, type WidgetAction } from './widgetActions.ts';

const today = '2026-12-27';
const tomorrow = '2026-12-28';
const bike: InboxTask = {
  id: 'bike',
  title: 'Fix the bike',
  icon: 'home',
  color: 'sky',
  duration: 45,
  remind: 5,
  note: 'Back wheel',
  steps: [{ title: 'Find the pump', done: false }],
  added: 1000,
};
const { added, ...details } = bike;
const report: Routine = {
  ...details,
  id: 'report',
  start: 570,
  repeat: { every: 1 },
  from: today,
  until: null,
};

function openStore() {
  const db = testDatabase();
  migrate(db);
  const store = createTaskStore(db);
  store.keep(bike);
  store.addRoutine(report);
  return store;
}
const action = (kind: WidgetAction['kind'], id: string, minutes = 0): WidgetAction => ({
  key: `${kind}-${id}`,
  kind,
  id,
  date: today,
  minutes,
});

test('finishing a repeating task finishes only that day', () => {
  const store = openStore();
  applyWidgetActions(store, [action('done', `report@${today}`)]);
  assert.deepEqual(
    [today, tomorrow].map((date) => store.tasksOn(date).map(({ done }) => done)),
    [[true], [false]],
  );
  applyWidgetActions(store, [action('undone', `report@${today}`)]);
  assert.equal(store.tasksOn(today)[0]?.done, false);
});

test('a task placed on the day keeps its details, and can go back', () => {
  const store = openStore();
  applyWidgetActions(store, [action('place', 'bike', 695)]);
  assert.deepEqual(store.inbox(), []);
  const placed = store.tasksOn(today).find(({ id }) => id === 'bike');
  assert.deepEqual(placed, { ...details, start: 695, done: false, routine: null });
  applyWidgetActions(store, [action('unplace', 'bike')]);
  assert.deepEqual(
    store.inbox().map(({ added, ...rest }) => rest),
    [details],
  );
  assert.equal(store.tasksOn(today).length, 1);
});

test('saving the same actions twice changes nothing more', () => {
  const store = openStore();
  const actions = [
    action('place', 'bike', 695),
    action('last', 'bike', 50),
    action('done', 'bike'),
  ];
  applyWidgetActions(store, actions);
  const once = store.everything();
  applyWidgetActions(store, actions);
  assert.deepEqual(store.everything(), once);
});

test('tasks deleted in the meantime are left alone', () => {
  const store = openStore();
  const before = store.everything();
  applyWidgetActions(store, [action('done', 'gone'), action('place', 'gone', 600)]);
  assert.deepEqual(store.everything(), before);
});
