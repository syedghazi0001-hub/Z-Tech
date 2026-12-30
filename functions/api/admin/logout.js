import { clearSessionCookie, jsonResponse } from '../../_lib/securityEngine.js';

export async function onRequestPost() {
  return jsonResponse({ ok: true }, 200, { 'Set-Cookie': clearSessionCookie() });
}
