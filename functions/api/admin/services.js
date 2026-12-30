import { bumpDataVersion, ensureDatabase, writeAuditLog } from '../../_lib/dbEngine.js';
import { jsonResponse, requireAdmin, sanitizeText } from '../../_lib/securityEngine.js';

export async function onRequestGet({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  const res = await env.DB.prepare('SELECT * FROM services ORDER BY featured DESC, sort_order ASC, id ASC').all();
  return jsonResponse({ services: res.results || [] });
}

export async function onRequestPut({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const b = await request.json().catch(() => ({}));
  const id = Number(b?.id);
  if (!id) return jsonResponse({ error: 'Service id required.' }, 400);

  const name = sanitizeText(b?.name, 80);
  const page_title = sanitizeText(b?.page_title || `${name} in Dubai`, 120);
  const short_desc = sanitizeText(b?.short_desc, 260);
  const price_note = sanitizeText(b?.price_note, 100);
  const featured = b?.featured ? 1 : 0;
  const is_active = b?.is_active === false ? 0 : 1;
  const now = Math.floor(Date.now() / 1000);

  await env.DB
    .prepare('UPDATE services SET name = ?, page_title = ?, short_desc = ?, price_note = ?, featured = ?, is_active = ?, updated_at = ? WHERE id = ?')
    .bind(name, page_title, short_desc, price_note, featured, is_active, now, id)
    .run();

  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'service_updated', `id:${id}`, name);
  return jsonResponse({ ok: true });
}

export async function onRequestPost({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const b = await request.json().catch(() => ({}));
  const name = sanitizeText(b?.name, 80);
  const slug = sanitizeText(b?.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), 60);
  const short_desc = sanitizeText(b?.short_desc, 260);
  const price_note = sanitizeText(b?.price_note || 'Confirm with Hassan', 100);
  const icon = sanitizeText(b?.icon || 'wrench', 32);
  if (!name || !slug) return jsonResponse({ error: 'Service name required.' }, 400);

  const now = Math.floor(Date.now() / 1000);
  await env.DB
    .prepare('INSERT INTO services (slug, name, page_title, icon, short_desc, price_note, featured, sort_order, is_active, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, 50, 1, ?)')
    .bind(slug, name, `${name} in Dubai`, icon, short_desc, price_note, now)
    .run();

  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'service_created', slug, name);
  return jsonResponse({ ok: true }, 201);
}
