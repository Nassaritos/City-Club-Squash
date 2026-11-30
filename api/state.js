import { getStore, isAdmin } from './_store.js';

const KEY = 'squash-state';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const store = await getStore();
    if (!store) return res.status(503).json({ error: 'Storage is not connected' });

    if (req.method === 'GET') {
      return res.status(200).json((await store.get(KEY)) ?? null);
    }

    if (req.method === 'POST') {
      if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });
      const body = typeof req.body === 'string' ? JSON.parse(req.body || 'null') : req.body;
      if (!body || !Array.isArray(body.players) || !Array.isArray(body.rounds) || typeof body.v !== 'number') {
        return res.status(400).json({ error: 'Invalid state' });
      }
      if (JSON.stringify(body).length > 300000) return res.status(413).json({ error: 'Too large' });
      await store.set(KEY, body);
      return res.status(200).json({ ok: true, v: body.v });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    return res.status(500).json({ error: 'Storage error', detail: String(e && e.message || e).slice(0, 200) });
  }
}
