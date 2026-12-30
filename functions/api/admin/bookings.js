import { bumpDataVersion, ensureDatabase, writeAuditLog } from '../../_lib/dbEngine.js';
import { ALLOWED_STATUSES } from '../../_lib/bookingEngine.js';
import { jsonResponse, requireAdmin, sanitizeText } from '../../_lib/securityEngine.js';

export async function onRequestGet({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const status = sanitizeText(url.searchParams.get('status'), 24);
  const q = sanitizeText(url.searchParams.get('q'), 80).toLowerCase();

  let rows;
  if (status && ALLOWED_STATUSES.includes(status)) {
    rows = await env.DB.prepare('SELECT * FROM bookings WHERE status = ? ORDER BY created_at DESC LIMIT 200').bind(status).all();
  } else {
    rows = await env.DB.prepare('SELECT * FROM bookings ORDER BY created_at DESC LIMIT 200').all();
  }

  let list = rows.results || [];
  if (q) {
    list = list.filter((b) =>
      `${b.ref_code} ${b.name} ${b.phone} ${b.service} ${b.area} ${b.issue}`.toLowerCase().includes(q)
    );
  }
  return jsonResponse({ bookings: list });
}

export async function onRequestPatch({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => ({}));
  const id = Number(body?.id);
  const status = sanitizeText(body?.status, 24);
  const admin_notes = sanitizeText(body?.admin_notes, 500);
  if (!id || !ALLOWED_STATUSES.includes(status)) {
    return jsonResponse({ error: 'Valid booking id and status are required.' }, 400);
  }

  const now = Math.floor(Date.now() / 1000);
  await env.DB
    .prepare('UPDATE bookings SET status = ?, admin_notes = ?, updated_at = ? WHERE id = ?')
    .bind(status, admin_notes, now, id)
    .run();

  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'booking_updated', `id:${id}`, `status=${status}`);
  return jsonResponse({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const id = Number(url.searchParams.get('id'));
  if (!id) return jsonResponse({ error: 'Booking id required.' }, 400);

  await env.DB.prepare('DELETE FROM bookings WHERE id = ?').bind(id).run();
  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'booking_deleted', `id:${id}`, '');
  return jsonResponse({ ok: true });
}
