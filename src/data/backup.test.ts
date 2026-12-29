/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays } from '../domain/day.ts';
import type { Everything } from '../domain/everything.ts';
import type { InboxTask } from '../domain/inbox.ts';
import type { Routine } from '../domain/routine.ts';
import type { Task } from '../domain/task.ts';
import { readBackup, writeBackup } from './backup.ts';
import { migrate } from './migrations.ts';
import { createTaskStore } from './taskStore.ts';
import { testDatabase } from './testDatabase.ts';

const today = '2026-12-26';
const looks = {
  icon: 'meal',
  color: 'moss',
  remind: 0,
  note: 'Bring "cash"\nand a pen',
  steps: [
    { title: 'Ask Zoë', done: true },
    { title: 'Go', done: false },
  ],
} as const;
const lunch: Task = {
  ...looks,
  id: 'a',
  title: 'Lunch at "Zoë\'s" 🍜\nupstairs',
  start: 785,
  duration: 45,
  done: false,
  routine: null,
};
const gym: Routine = {
  ...looks,
  id: 'gym',
  title: 'Gym',
  start: 0,
  duration: 60,
  repeat: { weekdays: [0, 3, 6] },
  from: today,
  until: null,
};
const water: Routine = { ...gym, id: 'water', repeat: { every: 3 }, until: '2027-02-28' };
const passport: InboxTask = {
  ...looks,
  id: 'p',
  title: 'Renew passport',
  duration: 30,
  remind: null,
  added: 1_798_300_000_000,
};
const nothing: Everything = { tasks: [], routines: [], inbox: [] };

function openStore() {
  const db = testDatabase();
  migrate(db);
  return { db, store: createTaskStore(db) };
}

/** A phone in use: finished, moved, deleted and changed days of routines, and an inbox. */
function usedStore() {
  const { store } = openStore();
  store.save(today, [lunch, { ...lunch, id: 'b', start: 1439, done: true, remind: 15 }]);
  store.save('2025-01-01', [{ ...lunch, id: 'old' }]);
  store.addRoutine(gym);
  store.addRoutine(water);
  const [first] = store.tasksOn(today).filter((task) => task.routine?.id === 'gym');
  assert.ok(first);
  store.save('2026-12-28', [{ ...first, done: true }]);
  store.remove(store.tasksOn('2026-12-27'));
  store.endRoutine('gym', '2027-01-10', { ...gym, id: 'gym2', start: 300, from: '2027-01-10' });
  store.keep(passport);
  store.keep({ ...passport, id: 'q', added: 5 });
  return store;
}

/** The file with one thing changed, which is how it could be damaged. */
function changed(change: (file: Record<string, Array<Record<string, unknown>>>) => void) {
  const file = JSON.parse(writeBackup({ saved: today, everything: usedStore().everything() }));
  change(file);
  return readBackup(JSON.stringify(file));
}

test('a backup restores everything on an empty phone', () => {
  const old = usedStore();
  const everything = old.everything();
  assert.equal(everything.tasks.length, 4);
  assert.equal(everything.routines.length, 3);
  const read = readBackup(writeBackup({ saved: today, everything }));
  assert.deepEqual(read, { saved: today, everything });
  if (typeof read === 'string') return;

  const { store } = openStore();
  store.replaceEverything(read.everything);
  assert.deepEqual(store.everything(), everything);
  assert.deepEqual(store.inbox(), old.inbox());
  for (let date = '2026-12-20'; date < '2027-03-10'; date = addDays(date, 1)) {
    assert.deepEqual(store.tasksOn(date), old.tasksOn(date), date);
  }
});

test('restoring replaces what was there, and what was there can be put back', () => {
  const store = usedStore();
  const before = store.everything();
  store.replaceEverything({ ...nothing, inbox: [passport] });
  assert.deepEqual(store.everything(), { ...nothing, inbox: [passport] });
  store.replaceEverything(before);
  assert.deepEqual(store.everything(), before);
});

test('if restoring fails, nothing is lost', () => {
  const store = usedStore();
  const before = store.everything();
  const broken = { ...lunch, id: 'c', date: today, start: 12.5 };
  assert.throws(() => store.replaceEverything({ ...nothing, tasks: [broken] }));
  assert.deepEqual(store.everything(), before);
});

test('an empty app can be backed up', () => {
  const { store } = openStore();
  const everything = store.everything();
  assert.deepEqual(everything, nothing);
  assert.deepEqual(readBackup(writeBackup({ saved: today, everything })), {
    saved: today,
    everything,
  });
});

test('a file written by hand can leave out the details', () => {
  const read = readBackup(`\uFEFF{ "app": "daystrip", "format": 1, "saved": "2026-12-26",
    "tasks": [{ "id": "1", "title": "Tea", "duration": 10, "date": "2026-12-27", "start": "07:05" }],
    "routines": [{ "id": "2", "title": "Run", "duration": 30, "start": "18:00",
      "weekdays": ["fri", "mon"], "from": "2026-12-27" }],
    "inbox": [{ "id": "3", "title": "Post", "duration": 5, "icon": "spaceship" }] }`);
  const plain = { icon: 'circle', color: 'marigold', remind: null, note: '', steps: [] };
  assert.deepEqual(read, {
    saved: today,
    everything: {
      tasks: [
        {
          ...plain,
          id: '1',
          title: 'Tea',
          duration: 10,
          date: '2026-12-27',
          start: 425,
          done: false,
          routine: null,
        },
      ],
      routines: [
        {
          ...plain,
          id: '2',
          title: 'Run',
          duration: 30,
          start: 1080,
          repeat: { weekdays: [1, 5] },
          from: '2026-12-27',
          until: null,
          except: [],
        },
      ],
      inbox: [{ ...plain, id: '3', title: 'Post', duration: 5, added: 0 }],
    },
  });
});

test('other files are recognised', () => {
  for (const source of ['', 'hello', 'null', '[]', '{}', '{"app":"other","format":1}', '{"app":']) {
    assert.equal(readBackup(source), 'notBackup', source);
  }
  assert.equal(readBackup('{"app":"daystrip","format":2,"new":"things"}'), 'newer');
});

test('a file with anything wrong in it is refused whole', () => {
  const wrong: Array<(file: Record<string, Array<Record<string, unknown>>>) => void> = [
    (file) => delete file.tasks,
    (file) => delete file.saved,
    (file) => delete file.format,
    (file) => delete file.inbox?.[0]?.title,
    (file) => Object.assign(file.tasks?.[0] ?? {}, { date: '2026-02-30' }),
    (file) => Object.assign(file.tasks?.[0] ?? {}, { start: '24:00' }),
    (file) => Object.assign(file.tasks?.[0] ?? {}, { start: 420 }),
    (file) => Object.assign(file.tasks?.[0] ?? {}, { duration: 0 }),
    (file) => Object.assign(file.tasks?.[0] ?? {}, { duration: '30' }),
    (file) => Object.assign(file.tasks?.[0] ?? {}, { done: 'yes' }),
    (file) => Object.assign(file.tasks?.[0] ?? {}, { remind: -5 }),
    (file) => Object.assign(file.tasks?.[0] ?? {}, { note: 5 }),
    (file) => Object.assign(file.tasks?.[0] ?? {}, { steps: 'Go' }),
    (file) => Object.assign(file.tasks?.[0] ?? {}, { steps: [{ done: true }] }),
    (file) => Object.assign(file.inbox?.[0] ?? {}, { steps: [{ title: 'Go', done: 1 }] }),
    (file) => Object.assign(file.tasks?.[0] ?? {}, { id: file.tasks?.[1]?.id }),
    (file) => Object.assign(file.tasks?.[0] ?? {}, { routine: { id: 'gym' } }),
    (file) => Object.assign(file.routines?.[0] ?? {}, { every: 2, weekdays: ['mon'] }),
    (file) => Object.assign(file.routines?.[0] ?? {}, { every: null, weekdays: null }),
    (file) => Object.assign(file.routines?.[0] ?? {}, { every: null, weekdays: ['monday'] }),
    (file) => Object.assign(file.routines?.[0] ?? {}, { except: ['soon'] }),
    (file) => Object.assign(file, { routines: [null] }),
  ];
  wrong.forEach((change, index) => {
    assert.equal(changed(change), 'damaged', `change ${index}`);
  });
  assert.equal(typeof changed(() => {}), 'object');
});

test('years of tasks stay quick', () => {
  const { store } = openStore();
  const tasks = Array.from({ length: 10_000 }, (_, index) => ({
    ...lunch,
    id: `t${index}`,
    date: addDays('2024-01-01', index % 1000),
  }));
  store.replaceEverything({ ...nothing, tasks });
  const read = readBackup(writeBackup({ saved: today, everything: store.everything() }));
  assert.ok(typeof read === 'object' && read.everything.tasks.length === 10_000);
});
