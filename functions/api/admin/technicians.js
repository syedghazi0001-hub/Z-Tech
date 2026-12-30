import { bumpDataVersion, ensureDatabase, writeAuditLog } from '../../_lib/dbEngine.js';
import { jsonResponse, normalizePhone, requireAdmin, sanitizeText } from '../../_lib/securityEngine.js';

export async function onRequestGet({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  const res = await env.DB.prepare('SELECT * FROM technicians ORDER BY sort_order ASC, id ASC').all();
  return jsonResponse({ technicians: res.results || [] });
}

export async function onRequestPost({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const b = await request.json().catch(() => ({}));
  const name = sanitizeText(b?.name, 80);
  const specialty = sanitizeText(b?.specialty, 100);
  const category_slug = sanitizeText(b?.category_slug || 'all', 60);
  const assigned_areas = sanitizeText(b?.assigned_areas || 'All Dubai', 240);
  const availability_status = ['available', 'busy', 'off_duty'].includes(b?.availability_status) ? b.availability_status : 'available';
  const image_url = sanitizeText(b?.image_url, 300);
  const phone = normalizePhone(b?.phone) || sanitizeText(b?.phone, 24);
  const experience = sanitizeText(b?.experience, 60);
  if (!name || !specialty) return jsonResponse({ error: 'Name and specialty are required.' }, 400);

  const now = Math.floor(Date.now() / 1000);
  await env.DB
    .prepare('INSERT INTO technicians (name, specialty, category_slug, assigned_areas, availability_status, image_url, phone, experience, is_active, sort_order, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 50, ?)')
    .bind(name, specialty, category_slug, assigned_areas, availability_status, image_url, phone, experience, now)
    .run();

  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'technician_created', name, `${specialty} [${category_slug}]`);
  return jsonResponse({ ok: true }, 201);
}

export async function onRequestPut({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const b = await request.json().catch(() => ({}));
  const id = Number(b?.id);
  const name = sanitizeText(b?.name, 80);
  const specialty = sanitizeText(b?.specialty, 100);
  const category_slug = sanitizeText(b?.category_slug || 'all', 60);
  const assigned_areas = sanitizeText(b?.assigned_areas || 'All Dubai', 240);
  const availability_status = ['available', 'busy', 'off_duty'].includes(b?.availability_status) ? b.availability_status : 'available';
  const image_url = sanitizeText(b?.image_url, 300);
  const phone = sanitizeText(b?.phone, 24);
  const experience = sanitizeText(b?.experience, 60);
  const is_active = b?.is_active === false || b?.is_active === 0 ? 0 : 1;
  if (!id || !name || !specialty) return jsonResponse({ error: 'Valid id, name, and specialty required.' }, 400);

  const now = Math.floor(Date.now() / 1000);
  await env.DB
    .prepare('UPDATE technicians SET name = ?, specialty = ?, category_slug = ?, assigned_areas = ?, availability_status = ?, image_url = ?, phone = ?, experience = ?, is_active = ?, updated_at = ? WHERE id = ?')
    .bind(name, specialty, category_slug, assigned_areas, availability_status, image_url, phone, experience, is_active, now, id)
    .run();

  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'technician_updated', `id:${id}`, `${name} [${category_slug}]`);
  return jsonResponse({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!id) return jsonResponse({ error: 'Technician id required.' }, 400);
  await env.DB.prepare('DELETE FROM technicians WHERE id = ?').bind(id).run();
  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'technician_deleted', `id:${id}`, '');
  return jsonResponse({ ok: true });
}
