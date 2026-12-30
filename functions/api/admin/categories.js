import { bumpDataVersion, ensureDatabase, writeAuditLog } from '../../_lib/dbEngine.js';
import { jsonResponse, requireAdmin, sanitizeText } from '../../_lib/securityEngine.js';

export async function onRequestGet({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  const res = await env.DB.prepare('SELECT * FROM categories ORDER BY sort_order ASC, id ASC').all();
  return jsonResponse({ categories: res.results || [] });
}

export async function onRequestPost({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const b = await request.json().catch(() => ({}));
  const name = sanitizeText(b?.name, 80);
  const slug = sanitizeText(b?.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), 60);
  const short_desc = sanitizeText(b?.short_desc, 220);
  const keywords = sanitizeText(b?.keywords, 400);
  const image_url = sanitizeText(b?.image_url, 300);
  const icon = sanitizeText(b?.icon || 'layers', 32);
  if (!name || !slug) return jsonResponse({ error: 'Category name required.' }, 400);

  const now = Math.floor(Date.now() / 1000);
  await env.DB
    .prepare('INSERT INTO categories (slug, name, icon, image_url, short_desc, keywords, sort_order, is_active, updated_at) VALUES (?, ?, ?, ?, ?, ?, 50, 1, ?)')
    .bind(slug, name, icon, image_url, short_desc, keywords, now)
    .run();

  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'category_created', slug, name);
  return jsonResponse({ ok: true }, 201);
}

export async function onRequestPut({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const b = await request.json().catch(() => ({}));
  const id = Number(b?.id);
  const name = sanitizeText(b?.name, 80);
  const short_desc = sanitizeText(b?.short_desc, 220);
  const keywords = sanitizeText(b?.keywords, 400);
  const image_url = sanitizeText(b?.image_url, 300);
  const is_active = b?.is_active === false || b?.is_active === 0 ? 0 : 1;
  if (!id || !name) return jsonResponse({ error: 'Valid id and name required.' }, 400);

  const now = Math.floor(Date.now() / 1000);
  await env.DB
    .prepare('UPDATE categories SET name = ?, short_desc = ?, keywords = ?, image_url = ?, is_active = ?, updated_at = ? WHERE id = ?')
    .bind(name, short_desc, keywords, image_url, is_active, now, id)
    .run();

  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'category_updated', `id:${id}`, name);
  return jsonResponse({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!id) return jsonResponse({ error: 'Category id required.' }, 400);
  await env.DB.prepare('DELETE FROM categories WHERE id = ?').bind(id).run();
  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'category_deleted', `id:${id}`, '');
  return jsonResponse({ ok: true });
}
