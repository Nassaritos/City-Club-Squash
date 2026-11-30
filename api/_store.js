import { Redis } from '@upstash/redis';

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const redis = url && token ? new Redis({ url, token }) : null;

export function isAdmin(req) {
  const pass = process.env.ADMIN_PASSWORD;
  return Boolean(pass) && req.headers['x-admin-password'] === pass;
}
