import { Redis } from '@upstash/redis';
import { createClient } from 'redis';
import { createClient as createLibsql } from '@libsql/client';

const restUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const restToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const tcpUrl = process.env.REDIS_URL || process.env.KV_URL;
const tursoUrl = process.env.TURSO_DATABASE_URL || process.env.LIBSQL_URL;
const tursoToken = process.env.TURSO_AUTH_TOKEN || process.env.LIBSQL_AUTH_TOKEN;

let tcpClient = null;
let turso = null;
let tursoReady = null;

// Returns { get, set } for whichever database is connected (Turso, Upstash or Redis), or null if none.
export async function getStore() {
  if (tursoUrl) {
    if (!turso) {
      turso = createLibsql({ url: tursoUrl, authToken: tursoToken });
      tursoReady = turso.execute('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL)');
    }
    await tursoReady;
    return {
      get: async (k) => {
        const r = await turso.execute({ sql: 'SELECT v FROM kv WHERE k = ?', args: [k] });
        return r.rows.length ? JSON.parse(r.rows[0].v) : null;
      },
      set: async (k, v) => turso.execute({
        sql: 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v',
        args: [k, JSON.stringify(v)],
      }),
    };
  }
  if (restUrl && restToken) {
    const r = new Redis({ url: restUrl, token: restToken });
    return {
      get: async (k) => r.get(k),
      set: async (k, v) => r.set(k, v),
    };
  }
  if (tcpUrl) {
    if (!tcpClient) {
      tcpClient = createClient({ url: tcpUrl });
      tcpClient.on('error', () => {});
      await tcpClient.connect();
    }
    return {
      get: async (k) => {
        const s = await tcpClient.get(k);
        return s ? JSON.parse(s) : null;
      },
      set: async (k, v) => tcpClient.set(k, JSON.stringify(v)),
    };
  }
  return null;
}

export function isAdmin(req) {
  const pass = process.env.ADMIN_PASSWORD;
  return Boolean(pass) && req.headers['x-admin-password'] === pass;
}

export const config = {
  storage: tursoUrl ? 'turso' : restUrl && restToken ? 'upstash-rest' : tcpUrl ? 'redis-url' : 'none',
  password: Boolean(process.env.ADMIN_PASSWORD),
};
