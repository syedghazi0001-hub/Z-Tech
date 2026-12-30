import { bumpDataVersion, ensureDatabase, writeAuditLog } from '../../_lib/dbEngine.js';
import { jsonResponse, requireAdmin, sanitizeText } from '../../_lib/securityEngine.js';

function parseFeatures(input) {
  if (Array.isArray(input)) return input.map((x) => sanitizeText(x, 160)).filter(Boolean);
  return String(input || '')
    .split(/\n|,/)
    .map((x) => sanitizeText(x, 160))
    .filter(Boolean);
}

export async function onRequestGet({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  const res = await env.DB.prepare('SELECT * FROM amc_plans ORDER BY sort_order ASC, id ASC').all();
  return jsonResponse({ plans: res.results || [] });
}

export async function onRequestPost({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const b = await request.json().catch(() => ({}));
  const name = sanitizeText(b?.name, 80);
  const slug = sanitizeText(b?.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), 60);
  const subtitle = sanitizeText(b?.subtitle, 120);
  const price_note = sanitizeText(b?.price_note || 'Confirm with Hassan', 100);
  const badge = sanitizeText(b?.badge, 40);
  const billing_cycle = ['monthly', 'annual', 'custom'].includes(b?.billing_cycle) ? b.billing_cycle : 'annual';
  const features_json = JSON.stringify(parseFeatures(b?.features || b?.features_text));
  const is_popular = b?.is_popular ? 1 : 0;
  if (!name || !slug) return jsonResponse({ error: 'Plan name required.' }, 400);

  const now = Math.floor(Date.now() / 1000);
  await env.DB
    .prepare('INSERT INTO amc_plans (slug, name, subtitle, price_note, badge, billing_cycle, features_json, is_popular, sort_order, is_active, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 50, 1, ?)')
    .bind(slug, name, subtitle, price_note, badge, billing_cycle, features_json, is_popular, now)
    .run();

  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'amc_plan_created', slug, name);
  return jsonResponse({ ok: true }, 201);
}

export async function onRequestPut({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const b = await request.json().catch(() => ({}));
  const id = Number(b?.id);
  const name = sanitizeText(b?.name, 80);
  const subtitle = sanitizeText(b?.subtitle, 120);
  const price_note = sanitizeText(b?.price_note || 'Confirm with Hassan', 100);
  const badge = sanitizeText(b?.badge, 40);
  const billing_cycle = ['monthly', 'annual', 'custom'].includes(b?.billing_cycle) ? b.billing_cycle : 'annual';
  const features_json = JSON.stringify(parseFeatures(b?.features || b?.features_text));
  const is_popular = b?.is_popular ? 1 : 0;
  const is_active = b?.is_active === false || b?.is_active === 0 ? 0 : 1;
  if (!id || !name) return jsonResponse({ error: 'Valid id and name required.' }, 400);

  const now = Math.floor(Date.now() / 1000);
  await env.DB
    .prepare('UPDATE amc_plans SET name = ?, subtitle = ?, price_note = ?, badge = ?, billing_cycle = ?, features_json = ?, is_popular = ?, is_active = ?, updated_at = ? WHERE id = ?')
    .bind(name, subtitle, price_note, badge, billing_cycle, features_json, is_popular, is_active, now, id)
    .run();

  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'amc_plan_updated', `id:${id}`, name);
  return jsonResponse({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!id) return jsonResponse({ error: 'Plan id required.' }, 400);
  await env.DB.prepare('DELETE FROM amc_plans WHERE id = ?').bind(id).run();
  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'amc_plan_deleted', `id:${id}`, '');
  return jsonResponse({ ok: true });
}
