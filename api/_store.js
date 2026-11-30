import { Redis } from '@upstash/redis';
import { createClient } from 'redis';

const restUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const restToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const tcpUrl = process.env.REDIS_URL || process.env.KV_URL;

let tcpClient = null;

// Returns { get, set } for whichever Redis is connected, or null if none.
export async function getStore() {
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
  storage: restUrl && restToken ? 'upstash-rest' : tcpUrl ? 'redis-url' : 'none',
  password: Boolean(process.env.ADMIN_PASSWORD),
};
