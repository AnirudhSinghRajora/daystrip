export type SqlValue = string | number | null;

/** The little of SQLite we use. The app and the tests each connect their own. */
export interface Database {
  /** Runs one or more statements that take no values. */
  exec(sql: string): void;
  run(sql: string, values: readonly SqlValue[]): void;
  all(sql: string, values: readonly SqlValue[]): Array<Record<string, unknown>>;
}

/** Does all of it or, if anything fails, none of it. */
export function inTransaction(db: Database, work: () => void) {
  db.exec('BEGIN IMMEDIATE');
  try {
    work();
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
