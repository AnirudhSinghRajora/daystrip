/// <reference types="node" />
import { DatabaseSync } from 'node:sqlite';
import type { Database } from './database.ts';

/** A real SQLite database for tests, in memory unless given a file. */
export function testDatabase(path = ':memory:'): Database & { close(): void } {
  const sqlite = new DatabaseSync(path);
  return {
    exec: (sql) => sqlite.exec(sql),
    run: (sql, values) => {
      sqlite.prepare(sql).run(...values);
    },
    all: (sql, values) => sqlite.prepare(sql).all(...values),
    close: () => sqlite.close(),
  };
}
