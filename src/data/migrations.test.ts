/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Database } from './database.ts';
import { migrate, migrations } from './migrations.ts';
import { createTaskStore } from './taskStore.ts';
import { testDatabase } from './testDatabase.ts';

const version = (db: Database) => db.all('PRAGMA user_version', [])[0]?.user_version;

const first = 'CREATE TABLE notes (body TEXT NOT NULL);';
const second = "ALTER TABLE notes ADD COLUMN mood TEXT NOT NULL DEFAULT 'calm';";

test('a new database gets every step, and opening it again changes nothing', () => {
  const db = testDatabase();
  migrate(db);
  assert.equal(version(db), migrations.length);
  migrate(db);
  assert.equal(version(db), migrations.length);
});

test('an older database gets only the steps it is missing and keeps its rows', () => {
  const db = testDatabase();
  migrate(db, [first]);
  db.run('INSERT INTO notes (body) VALUES (?)', ['hello']);
  migrate(db, [first, second]);
  assert.equal(version(db), 2);
  assert.deepEqual({ ...db.all('SELECT * FROM notes', [])[0] }, { body: 'hello', mood: 'calm' });
});

test('tasks saved before reminders existed get one at their start', () => {
  const db = testDatabase();
  migrate(db, migrations.slice(0, 1));
  db.exec("INSERT INTO tasks VALUES ('a', '2026-12-26', 'Lunch', 'meal', 'moss', 780, 45, 0)");
  migrate(db);
  assert.deepEqual(
    { ...db.all('SELECT title, start, remind FROM tasks', [])[0] },
    { title: 'Lunch', start: 780, remind: 0 },
  );
});

test('tasks saved before notes and steps existed have none', () => {
  const db = testDatabase();
  migrate(db, migrations.slice(0, 4));
  db.exec(`INSERT INTO tasks VALUES ('a', '2026-12-26', 'Lunch', 'meal', 'moss', 780, 45, 0, 5,
    NULL, NULL)`);
  db.exec("INSERT INTO inbox VALUES ('b', 'Post', 'circle', 'sky', 30, NULL, 1)");
  migrate(db);
  const store = createTaskStore(db);
  assert.partialDeepStrictEqual(store.tasksOn('2026-12-26'), [
    { title: 'Lunch', remind: 5, note: '', steps: [] },
  ]);
  assert.partialDeepStrictEqual(store.inbox(), [{ title: 'Post', note: '', steps: [] }]);
});

test('a list of steps that can’t be read is left out, and the task still shows', () => {
  const db = testDatabase();
  migrate(db);
  db.exec(`INSERT INTO inbox (id, title, icon, color, duration, added, steps) VALUES
    ('a', 'One', 'circle', 'sky', 30, 3, 'oops'), ('b', 'Two', 'circle', 'sky', 30, 2, '[null]'),
    ('c', 'Three', 'circle', 'sky', 30, 1, '{}')`);
  const items = createTaskStore(db).inbox();
  assert.deepEqual(
    items.map(({ title, steps }) => [title, steps.length]),
    [
      ['One', 0],
      ['Two', 0],
      ['Three', 0],
    ],
  );
});

test('a step that fails half way leaves the database as it was', () => {
  const db = testDatabase();
  migrate(db, [first]);
  db.run('INSERT INTO notes (body) VALUES (?)', ['hello']);
  assert.throws(() => migrate(db, [first, `${second} DROP TABLE missing;`]));
  assert.equal(version(db), 1);
  assert.deepEqual({ ...db.all('SELECT * FROM notes', [])[0] }, { body: 'hello' });
});

test('a database from a newer version of the app is left alone', () => {
  const db = testDatabase();
  migrate(db, [first, second]);
  assert.throws(() => migrate(db, [first]), /newer version/);
  assert.equal(version(db), 2);
});
