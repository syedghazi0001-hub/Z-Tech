import { ensureDatabase } from '../_lib/dbEngine.js';
import { getPublicBootstrap } from '../_lib/contentEngine.js';
import { jsonResponse } from '../_lib/securityEngine.js';

export async function onRequestGet({ env }) {
  try {
    await ensureDatabase(env);
    const data = await getPublicBootstrap(env);
    return jsonResponse(data, 200, { 'Cache-Control': 'public, max-age=30' });
  } catch (err) {
    return jsonResponse({ error: 'Database unavailable', detail: String(err?.message || '') }, 500);
  }
}
