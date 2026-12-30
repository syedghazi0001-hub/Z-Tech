import { bumpDataVersion, ensureDatabase, writeAuditLog } from '../../_lib/dbEngine.js';
import { jsonResponse, requireAdmin, sanitizeText } from '../../_lib/securityEngine.js';

const EDITABLE_KEYS = [
  'company_name', 'tagline', 'hero_headline', 'hero_subtext',
  'topbar_text', 'phone_display', 'phone_raw', 'whatsapp_raw',
  'instagram_url', 'accent_color', 'footer_credit'
];

export async function onRequestGet({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const res = await env.DB.prepare('SELECT key, value FROM site_settings').all();
  return jsonResponse({ settings: Object.fromEntries((res.results || []).map((r) => [r.key, r.value])) });
}

export async function onRequestPut({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => ({}));
  const now = Math.floor(Date.now() / 1000);
  const stmts = [];
  for (const key of EDITABLE_KEYS) {
    if (body[key] !== undefined) {
      const val = sanitizeText(body[key], 300);
      stmts.push(
        env.DB.prepare('INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)').bind(key, val, now)
      );
    }
  }
  if (!stmts.length) return jsonResponse({ error: 'No editable settings provided.' }, 400);

  await env.DB.batch(stmts);
  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'settings_updated', 'site_settings', `${stmts.length} keys`);
  return jsonResponse({ ok: true });
}
