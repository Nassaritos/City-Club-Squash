import { config, isAdmin } from './_store.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  if (!config.password || config.storage === 'none') return res.status(503).json({ error: 'Not configured', ...config });
  return isAdmin(req) ? res.status(200).json({ ok: true }) : res.status(401).json({ error: 'Incorrect password' });
}
