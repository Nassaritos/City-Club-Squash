import { redis, isAdmin } from './_store.js';

const KEY = 'squash-state';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!redis) return res.status(503).json({ error: 'Storage is not connected' });

  if (req.method === 'GET') {
    const state = await redis.get(KEY);
    return res.status(200).json(state ?? null);
  }

  if (req.method === 'POST') {
    if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });
    const body = typeof req.body === 'string' ? JSON.parse(req.body || 'null') : req.body;
    if (!body || !Array.isArray(body.players) || !Array.isArray(body.rounds) || typeof body.v !== 'number') {
      return res.status(400).json({ error: 'Invalid state' });
    }
    if (JSON.stringify(body).length > 300000) return res.status(413).json({ error: 'Too large' });
    await redis.set(KEY, body);
    return res.status(200).json({ ok: true, v: body.v });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
}
