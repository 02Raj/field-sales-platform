import * as SQLite from "expo-sqlite";

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDb() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync("beatline.db");
      await db.execAsync(`
        create table if not exists outbox (
          id text primary key,
          type text not null,
          payload text not null,
          created_at_device text not null,
          attempts integer not null default 0,
          last_error text,
          synced_at text
        );
        create table if not exists kv (
          key text primary key,
          value text not null
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}
