# City Club Squash

Static page (`index.html`) plus two Vercel functions that store results in Upstash Redis.

## One-time setup on Vercel
1. Project → **Storage** → **Create Database** → **Upstash for Redis** (free plan) → connect it to this project.
2. Project → **Settings → Environment Variables** → add `ADMIN_PASSWORD` = your admin password.
3. **Deployments** → latest → **Redeploy**.

Framework preset: **Other**. No build command.
