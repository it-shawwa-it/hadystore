import { drizzle as drizzlePg } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import { DDL } from './ddl';

// في الإنتاج: DATABASE_URL تشير إلى Supabase (Postgres حقيقي).
// محلياً بدون DATABASE_URL: نستخدم PGlite (Postgres مضمّن) حتى يعمل المتجر فوراً للتجربة.
let dbPromise: Promise<any> | null = null;

async function init(): Promise<any> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const client = postgres(url, { prepare: false });
    return drizzlePg(client, { schema });
  }
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle: drizzlePglite } = await import('drizzle-orm/pglite');
  const client = new PGlite();
  await client.waitReady;
  await client.exec(DDL);
  return drizzlePglite(client, { schema });
}

export function getDb(): Promise<any> {
  if (!dbPromise) dbPromise = init();
  return dbPromise;
}
