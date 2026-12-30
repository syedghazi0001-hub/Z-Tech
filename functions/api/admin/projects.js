import { bumpDataVersion, ensureDatabase, writeAuditLog } from '../../_lib/dbEngine.js';
import { jsonResponse, requireAdmin, sanitizeText } from '../../_lib/securityEngine.js';

export async function onRequestGet({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  const res = await env.DB.prepare('SELECT * FROM recent_work ORDER BY sort_order ASC, id ASC').all();
  return jsonResponse({ projects: res.results || [] });
}

export async function onRequestPost({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const b = await request.json().catch(() => ({}));
  const title = sanitizeText(b?.title, 100);
  const tag = sanitizeText(b?.tag || 'Project', 60);
  const description = sanitizeText(b?.description, 260);
  const before_image_url = sanitizeText(b?.before_image_url, 400);
  const after_image_url = sanitizeText(b?.after_image_url, 400);
  const is_pair = b?.is_pair ? 1 : 0;
  const sort_order = Number.isFinite(Number(b?.sort_order)) ? Number(b.sort_order) : 50;
  const is_active = b?.is_active === false || b?.is_active === 0 ? 0 : 1;

  if (!title) return jsonResponse({ error: 'Project title is required.' }, 400);
  if (!after_image_url) return jsonResponse({ error: 'After / main image is required.' }, 400);

  const now = Math.floor(Date.now() / 1000);
  const res = await env.DB
    .prepare('INSERT INTO recent_work (title, tag, description, before_image_url, after_image_url, is_pair, sort_order, is_active, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(title, tag, description, before_image_url, after_image_url, is_pair, sort_order, is_active, now)
    .run();

  await bumpDataVersion(env);
  await writeAuditLog(env, auth.admin?.email || 'admin', 'create_project', title, tag);
  return jsonResponse({ ok: true, id: res.meta?.last_row_id }, 201);
}

export async function onRequestPut({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const b = await request.json().catch(() => ({}));
  const id = Number(b?.id);
  if (!id) return jsonResponse({ error: 'Valid project id is required.' }, 400);

  const title = sanitizeText(b?.title, 100);
  const tag = sanitizeText(b?.tag || 'Project', 60);
  const description = sanitizeText(b?.description, 260);
  const before_image_url = sanitizeText(b?.before_image_url, 400);
  const after_image_url = sanitizeText(b?.after_image_url, 400);
  const is_pair = b?.is_pair ? 1 : 0;
  const sort_order = Number.isFinite(Number(b?.sort_order)) ? Number(b.sort_order) : 50;
  const is_active = b?.is_active === false || b?.is_active === 0 ? 0 : 1;

  if (!title) return jsonResponse({ error: 'Project title is required.' }, 400);
  if (!after_image_url) return jsonResponse({ error: 'After / main image is required.' }, 400);

  const now = Math.floor(Date.now() / 1000);
  await env.DB
    .prepare('UPDATE recent_work SET title = ?, tag = ?, description = ?, before_image_url = ?, after_image_url = ?, is_pair = ?, sort_order = ?, is_active = ?, updated_at = ? WHERE id = ?')
    .bind(title, tag, description, before_image_url, after_image_url, is_pair, sort_order, is_active, now, id)
    .run();

  await bumpDataVersion(env);
  await writeAuditLog(env, auth.admin?.email || 'admin', 'update_project', title, String(id));
  return jsonResponse({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const id = Number(url.searchParams.get('id'));
  if (!id) return jsonResponse({ error: 'Project id required.' }, 400);

  await env.DB.prepare('DELETE FROM recent_work WHERE id = ?').bind(id).run();
  await bumpDataVersion(env);
  await writeAuditLog(env, auth.admin?.email || 'admin', 'delete_project', String(id), '');
  return jsonResponse({ ok: true });
}
