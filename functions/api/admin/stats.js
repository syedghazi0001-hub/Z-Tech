import { ensureDatabase } from '../../_lib/dbEngine.js';
import { jsonResponse, requireAdmin } from '../../_lib/securityEngine.js';

export async function onRequestGet({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const [countsRes, logsRes] = await Promise.all([
    env.DB.prepare('SELECT status, COUNT(*) as cnt FROM bookings GROUP BY status').all(),
    env.DB.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 30').all()
  ]);

  const byStatus = { new: 0, confirmed: 0, assigned: 0, completed: 0, cancelled: 0 };
  let total = 0;
  for (const r of countsRes.results || []) {
    byStatus[r.status] = Number(r.cnt);
    total += Number(r.cnt);
  }

  return jsonResponse({ total, byStatus, logs: logsRes.results || [] });
}
