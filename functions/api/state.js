import { ensureDatabase } from '../_lib/dbEngine.js';
import { jsonResponse } from '../_lib/securityEngine.js';

export async function onRequestGet({ env }) {
  try {
    await ensureDatabase(env);
    const row = await env.DB.prepare('SELECT value FROM site_settings WHERE key = ?').bind('data_version').first();
    return jsonResponse({ data_version: Number(row?.value) || 1 });
  } catch {
    return jsonResponse({ data_version: 0 }, 500);
  }
}
