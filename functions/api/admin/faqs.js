import { bumpDataVersion, ensureDatabase, writeAuditLog } from '../../_lib/dbEngine.js';
import { jsonResponse, requireAdmin, sanitizeText } from '../../_lib/securityEngine.js';

export async function onRequestGet({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  const res = await env.DB.prepare('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC').all();
  return jsonResponse({ faqs: res.results || [] });
}

export async function onRequestPost({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const b = await request.json().catch(() => ({}));
  const question = sanitizeText(b?.question, 220);
  const answer = sanitizeText(b?.answer, 600);
  if (!question || !answer) return jsonResponse({ error: 'Question and answer required.' }, 400);

  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare('INSERT INTO faqs (question, answer, sort_order, is_active, updated_at) VALUES (?, ?, 50, 1, ?)').bind(question, answer, now).run();
  await bumpDataVersion(env);
  await writeAuditLog(env, auth.session.email, 'faq_created', 'faqs', question.slice(0, 60));
  return jsonResponse({ ok: true }, 201);
}

export async function onRequestDelete({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!id) return jsonResponse({ error: 'FAQ id required.' }, 400);
  await env.DB.prepare('DELETE FROM faqs WHERE id = ?').bind(id).run();
  await bumpDataVersion(env);
  return jsonResponse({ ok: true });
}
