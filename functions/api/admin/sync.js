import { ensureDatabase } from '../../_lib/dbEngine.js';
import { jsonResponse, requireAdmin } from '../../_lib/securityEngine.js';

export async function onRequestGet({ request, env }) {
  const admin = await requireAdmin(request, env);
  if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401);

  try {
    await ensureDatabase(env);
    const [verRow, bookRow] = await env.DB.batch([
      env.DB.prepare('SELECT value FROM site_settings WHERE key = ?').bind('data_version'),
      env.DB.prepare('SELECT COUNT(*) as c, COALESCE(MAX(updated_at), 0) as u FROM bookings')
    ]);
    return jsonResponse({
      data_version: Number(verRow?.results?.[0]?.value) || 1,
      booking_count: Number(bookRow?.results?.[0]?.c) || 0,
      booking_updated_at: Number(bookRow?.results?.[0]?.u) || 0,
      server_time: Math.floor(Date.now() / 1000)
    });
  } catch {
    return jsonResponse({ error: 'Sync failed' }, 500);
  }
}
