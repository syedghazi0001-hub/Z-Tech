import { bumpDataVersion, ensureDatabase, writeAuditLog } from '../../_lib/dbEngine.js';
import { jsonResponse, requireAdmin, sanitizeText } from '../../_lib/securityEngine.js';

export async function onRequestGet({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  const res = await env.DB.prepare('SELECT * FROM areas ORDER BY sort_order ASC, id ASC').all();
  return jsonResponse({ areas: res.results || [] });
}

export async function onRequestPost({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const b = await request.json().catch(() => ({}));
  const name = sanitizeText(b?.name, 80);
  const slug = sanitizeText(b?.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), 60);
  const showcase_service = sanitizeText(b?.showcase_service || 'ac-repair', 60);
  const showcase_title = sanitizeText(b?.showcase_title || `Maintenance Services in ${name}`, 120);
  const note = sanitizeText(b?.note || `24/7 dispatch across ${name}.`, 260);
  if (!name || !slug) return jsonResponse({ error: 'Area name required.' }, 400);

  const now = Math.floor(Date.now() / 1000);
  await env.DB
    .prepare('INSERT INTO areas (slug, name, showcase_service, showcase_title, note, sort_order, is_active, updated_at) VALUES (?, ?, ?, ?, ?, 50, 1, ?)')
    .bind(slug, name, showcase_service, showcase_title, note, now)
    .run();

  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'area_created', slug, name);
  return jsonResponse({ ok: true }, 201);
}

export async function onRequestDelete({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!id) return jsonResponse({ error: 'Area id required.' }, 400);
  await env.DB.prepare('DELETE FROM areas WHERE id = ?').bind(id).run();
  await bumpDataVersion(env);
  return jsonResponse({ ok: true });
}
