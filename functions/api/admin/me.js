import { jsonResponse, readAdminSession } from '../../_lib/securityEngine.js';

export async function onRequestGet({ request, env }) {
  const session = await readAdminSession(request, env);
  if (!session) return jsonResponse({ authenticated: false }, 401);
  return jsonResponse({ authenticated: true, user: { email: session.email, name: session.name, role: session.role } });
}
