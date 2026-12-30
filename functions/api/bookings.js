import { ensureDatabase } from '../_lib/dbEngine.js';
import { checkRateLimit } from '../_lib/rateLimitEngine.js';
import { createPublicBooking } from '../_lib/bookingEngine.js';
import { jsonResponse } from '../_lib/securityEngine.js';

export async function onRequestPost({ request, env }) {
  try {
    await ensureDatabase(env);
    const rl = await checkRateLimit(env, request, 'booking_ip', 25, 600);
    if (!rl.ok) {
      return jsonResponse({ error: rl.error, code: 'RATE_LIMITED', retry_after_sec: rl.retry_after_sec }, 429);
    }

    let body = {};
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
    }

    const result = await createPublicBooking(env, request, body);
    return jsonResponse(result.data, result.status);
  } catch (err) {
    return jsonResponse({ error: 'Could not save booking. Please try WhatsApp directly.' }, 500);
  }
}
