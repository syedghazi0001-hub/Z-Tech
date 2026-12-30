# ZH Technical Expert — Cloudflare Pages + D1 Full-Stack App

Complete GitHub-ready **Vite + React + Cloudflare Pages Functions + Cloudflare D1** project with modular engines, Day-1 security hardening, WhatsApp integration, and a live customizable Admin Panel (`/admin`).

## Architecture (Modular Engines)

- `functions/_lib/dbEngine.js` — Auto-bootstraps all D1 tables, indexes, and default seed data lazily (`_tablesReady`), plus `data_version` sync & audit logger.
- `functions/_lib/securityEngine.js` — Text sanitization, phone/date validation, spam shield, honeypot, PBKDF2-SHA256 password hashing, and HMAC-SHA256 `HttpOnly; Secure; SameSite=Lax` cookie sessions.
- `functions/_lib/rateLimitEngine.js` — D1 sliding-window rate limiter with auto-prune and `429` `retry_after_sec`.
- `functions/_lib/bookingEngine.js` — Idempotency replay protection, duplicate guard, reference code generator, and booking lifecycle.
- `functions/_lib/whatsappEngine.js` — Pre-filled WhatsApp booking & admin reply link builder.
- `functions/_lib/contentEngine.js` — Dynamic CMS loader for settings, 16 services, 12 Dubai areas, and FAQs.

## Deploy to Cloudflare Pages (GitHub)

1. Push this folder to a **GitHub repository**.
2. Go to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Select the repo and configure:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Create a **Cloudflare D1 Database** (e.g. `zh-technical-db`), then go to **Pages Project → Settings → Functions → D1 Database Bindings**:
   - **Variable name:** `DB`
   - **D1 Database:** `zh-technical-db`
   *(Tables auto-create on the first API request! Optionally paste `schema.sql` in the D1 Web Console — it contains zero `--` comments.)*
5. Go to **Settings → Environment variables (Encrypted Secrets)** and add:
   - `ADMIN_EMAIL` (e.g. `admin@zhexperts.com`)
   - `ADMIN_PASSWORD` (strong password for `/admin`)
   - `SESSION_SECRET` (random 32+ character string)
6. Redeploy once — your site + `/admin` panel are live!
