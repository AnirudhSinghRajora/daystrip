/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays } from '../domain/day.ts';
import type { Routine } from '../domain/routine.ts';
import { migrate } from './migrations.ts';
import { createTaskStore } from './taskStore.ts';
import { testDatabase } from './testDatabase.ts';

const day = (number: number) => addDays('2026-12-26', number - 1);
const stretch: Routine = {
  id: 'r',
  title: 'Stretch',
  icon: 'exercise',
  color: 'moss',
  start: 420,
  duration: 15,
  remind: 10,
  note: 'Bring water',
  steps: [{ title: 'Warm up', done: false }],
  repeat: { every: 1 },
  from: day(1),
  until: null,
};

function openStore(...routines: Routine[]) {
  const db = testDatabase();
  migrate(db);
  const store = createTaskStore(db);
  for (const routine of routines) store.addRoutine(routine);
  const only = (date: string) => {
    const [task, ...rest] = store.tasksOn(date);
    assert.ok(task && rest.length === 0, `one task on ${date}`);
    return task;
  };
  /** Titles on the first few days, with done ones marked. */
  const week = (days = 5) =>
    Array.from({ length: days }, (_, index) =>
      store
        .tasksOn(day(index + 1))
        .map((task) => task.title + (task.done ? '!' : ''))
        .join('+'),
    );
  /** Everything stored, to compare before and after. */
  const everything = () =>
    ['routines', 'routine_exceptions', 'tasks'].map((table) =>
      db.all(`SELECT * FROM ${table} ORDER BY 1, 2`, []),
    );
  return { store, only, week, everything };
}

test('a routine comes back exactly as it was saved', () => {
  const weekly: Routine = {
    ...stretch,
    id: 'w',
    remind: null,
    repeat: { weekdays: [0, 6] },
    until: day(9),
  };
  const { store } = openStore(stretch, weekly);
  assert.deepEqual(store.routine('r', day(1)), stretch);
  assert.deepEqual(store.routine('w', day(1)), weekly);
  assert.equal(store.routine('none', day(1)), null);
});

test('it shows on its days without storing them', () => {
  const { week, everything } = openStore({ ...stretch, repeat: { every: 2 } });
  assert.deepEqual(week(), ['Stretch', '', 'Stretch', '', 'Stretch']);
  assert.equal(everything()[2]?.length, 0);
});

test('finishing one day leaves the others', () => {
  const { store, only, week } = openStore(stretch);
  store.save(day(2), [{ ...only(day(2)), done: true }]);
  assert.deepEqual(week(3), ['Stretch', 'Stretch!', 'Stretch']);
  assert.deepEqual(only(day(2)).routine, { id: 'r', date: day(2) });
});

test('deleting one day leaves the others', () => {
  const { store, only, week } = openStore(stretch);
  store.remove([only(day(2))]);
  assert.deepEqual(week(3), ['Stretch', '', 'Stretch']);
});

test('one day can move onto another, next to the one already there', () => {
  const { store, only, week } = openStore(stretch);
  store.save(day(3), [{ ...only(day(2)), title: 'Late' }]);
  assert.deepEqual(week(4), ['Stretch', '', 'Late+Stretch', 'Stretch']);
});

test('bringing back a deleted day does not double it', () => {
  const { store, only, week } = openStore(stretch);
  const task = only(day(2));
  store.remove([task]);
  store.save(day(2), [task]);
  assert.deepEqual(week(3), ['Stretch', 'Stretch', 'Stretch']);
});

test('ending it keeps the days before', () => {
  const { store, week } = openStore(stretch);
  store.endRoutine('r', day(3), null);
  assert.deepEqual(week(), ['Stretch', 'Stretch', '', '', '']);
});

test('ending it on its first day removes it', () => {
  const { store, week } = openStore(stretch);
  store.endRoutine('r', day(1), null);
  assert.deepEqual(week(2), ['', '']);
  assert.equal(store.routine('r', day(1)), null);
});

test('a change from one day on replaces later changes, but not finished tasks', () => {
  const { store, only, week } = openStore(stretch);
  store.save(day(1), [{ ...only(day(1)), title: 'Before' }]);
  store.save(day(4), [{ ...only(day(4)), title: 'Changed' }]);
  store.save(day(5), [{ ...only(day(5)), done: true }]);
  store.endRoutine('r', day(3), { ...stretch, id: 'n', title: 'Yoga', from: day(3) });
  assert.deepEqual(week(6), ['Before', 'Stretch', 'Yoga', 'Yoga', 'Stretch!', 'Yoga']);
  // It still belongs to the routine, so it can be changed together with it.
  assert.equal(only(day(5)).routine?.id, 'n');
});

test('steps ticked on one day stay there, and survive a change to the rule', () => {
  const { store, only, everything } = openStore(stretch);
  const started = { ...only(day(3)), steps: [{ title: 'Warm up', done: true }] };
  store.save(day(3), [started]);
  assert.deepEqual(only(day(3)).steps, started.steps);
  assert.deepEqual(only(day(4)).steps, stretch.steps);

  // What the app does when a day that was started is changed from then on.
  const before = everything();
  const longer = { ...stretch, id: 's2', duration: 40, from: day(3) };
  const undo = store.endRoutine(stretch.id, day(3), longer);
  store.save(day(3), [{ ...started, duration: 40, routine: { id: 's2', date: day(3) } }]);
  assert.deepEqual(only(day(3)).steps, started.steps);
  assert.deepEqual(only(day(4)).steps, stretch.steps);
  undo();
  assert.deepEqual(everything(), before);
});

test('ending or changing a routine can be undone completely', () => {
  for (const next of [null, { ...stretch, id: 'n', title: 'Yoga', from: day(3) }]) {
    for (const from of [day(1), day(3)]) {
      const { store, only, everything } = openStore(stretch, { ...stretch, id: 'other' });
      const mine = (date: string) =>
        store.tasksOn(date).filter((task) => task.routine?.id === 'r')[0] ?? only(date);
      store.save(day(4), [{ ...mine(day(4)), title: 'Changed' }]);
      store.save(day(5), [{ ...mine(day(5)), done: true }]);
      store.remove([mine(day(6))]);
      const before = everything();
      const undo = store.endRoutine('r', from, next && { ...next, from });
      assert.notDeepEqual(everything(), before);
      undo();
      assert.deepEqual(everything(), before);
    }
  }
});

test('days ahead include routines up to a date, and all other tasks', () => {
  const { store } = openStore(stretch);
  const { routine, ...plain } = { ...store.tasksOn(day(1))[0], routine: null };
  store.save(day(40), [{ ...plain, id: 'far', title: 'Far', routine } as never]);
  const days = store.daysFrom(day(2), day(4));
  assert.deepEqual([...days.keys()].sort(), [day(2), day(3), day(4), day(40)]);
});

test('ending a routine that already ended does not bring days back', () => {
  const { store, week, only } = openStore(stretch);
  store.save(day(3), [{ ...only(day(3)), done: true }]);
  store.endRoutine('r', day(2), null);
  assert.deepEqual(week(), ['Stretch', '', 'Stretch!', '', '']);
  store.endRoutine('r', day(3), null);
  assert.deepEqual(week(), ['Stretch', '', 'Stretch!', '', '']);
});

test('a routine is only found on days it still runs', () => {
  const { store } = openStore(stretch);
  store.endRoutine('r', day(3), null);
  assert.equal(store.routine('r', day(2))?.id, 'r');
  assert.equal(store.routine('r', day(3)), null);
});
