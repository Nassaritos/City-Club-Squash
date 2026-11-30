# City Club Squash

Static page (`index.html`) plus Vercel functions in `api/` that store results in Redis.

## Setup on Vercel
1. Project → **Storage** → create a Redis database (Upstash for Redis recommended) → **Connect Project** to this project.
2. Project → **Settings → Environment Variables** → add `ADMIN_PASSWORD`.
3. **Deployments** → latest → ⋯ → **Redeploy**.
4. Open `/api/health` — it should show `"storageWorks": true` and `"passwordSet": true`.

Framework preset: **Other**. No build command.
