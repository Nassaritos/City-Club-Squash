import { config, getStore } from './_store.js';

// Shows what is configured (never shows secret values).
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  let storageWorks = false, error = null;
  try {
    const store = await getStore();
    if (store) { await store.get('squash-state'); storageWorks = true; }
  } catch (e) {
    error = String(e && e.message || e).slice(0, 200);
  }
  res.status(200).json({ storage: config.storage, storageWorks, passwordSet: config.password, error });
}
