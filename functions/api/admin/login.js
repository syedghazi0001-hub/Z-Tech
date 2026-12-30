import { ensureDatabase, writeAuditLog } from '../../_lib/dbEngine.js';
import { checkRateLimit, clearRateLimit } from '../../_lib/rateLimitEngine.js';
import { createSessionCookie, jsonResponse, sanitizeText, verifyPassword } from '../../_lib/securityEngine.js';

export async function onRequestPost({ request, env }) {
  try {
    await ensureDatabase(env);
    let body = {};
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON body.' }, 400);
    }

    const email = sanitizeText(body?.email, 120).toLowerCase();
    const password = String(body?.password || '').slice(0, 200);
    if (!email || !password) {
      return jsonResponse({ error: 'Email and password are required.' }, 400);
    }

    const rl = await checkRateLimit(env, request, 'admin_login', 5, 900, email);
    if (!rl.ok) {
      return jsonResponse({ error: 'Too many login attempts. Please wait.', code: 'RATE_LIMITED', retry_after_sec: rl.retry_after_sec }, 429);
    }

    const user = await env.DB.prepare('SELECT id, email, name, password_hash, role FROM admin_users WHERE email = ?').bind(email).first();
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return jsonResponse({ error: 'Invalid email or password.' }, 401);
    }

    await clearRateLimit(env, request, 'admin_login', email);
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare('UPDATE admin_users SET last_login_at = ? WHERE id = ?').bind(now, user.id).run();
    await writeAuditLog(env, user.email, 'admin_login', 'session', 'Login successful');

    const cookie = await createSessionCookie(env, user);
    return jsonResponse(
      { ok: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } },
      200,
      { 'Set-Cookie': cookie }
    );
  } catch {
    return jsonResponse({ error: 'Login failed. Verify ADMIN_PASSWORD secret is configured in Cloudflare.' }, 500);
  }
}
