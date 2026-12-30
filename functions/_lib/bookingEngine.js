import {
  sanitizeText,
  normalizePhone,
  isValidCalendarDate,
  isPastDate,
  checkSpamShield,
  getClientIp
} from './securityEngine.js';
import { bumpDataVersion, writeAuditLog } from './dbEngine.js';
import { buildBookingWhatsAppMessage, buildWhatsAppUrl } from './whatsappEngine.js';

export const ALLOWED_STATUSES = ['new', 'confirmed', 'assigned', 'completed', 'cancelled'];

export async function createPublicBooking(env, request, body) {
  const spam = checkSpamShield(body);
  if (spam.honeypot) {
    return {
      status: 200,
      data: { ok: true, ref_code: 'ZH-RECEIVED', whatsapp_url: '' }
    };
  }
  if (spam.blocked) {
    return { status: 400, data: { error: spam.reason } };
  }

  const name = sanitizeText(body?.name, 80);
  const phone = normalizePhone(body?.phone);
  const service = sanitizeText(body?.service, 80);
  const area = sanitizeText(body?.area, 80);
  const preferred_date = sanitizeText(body?.date || body?.preferred_date, 12);
  const issue = sanitizeText(body?.issue, 600);
  const idempotency_key = sanitizeText(body?.idempotency_key, 80) || crypto.randomUUID();

  if (name.length < 2) return { status: 400, data: { error: 'Please enter your full name.' } };
  if (!phone) return { status: 400, data: { error: 'Please enter a valid phone / WhatsApp number.' } };
  if (service.length < 2) return { status: 400, data: { error: 'Please select a service.' } };
  if (area.length < 2) return { status: 400, data: { error: 'Please select your Dubai area.' } };
  if (!isValidCalendarDate(preferred_date)) return { status: 400, data: { error: 'Please choose a valid date.' } };
  if (isPastDate(preferred_date)) return { status: 400, data: { error: 'Preferred date cannot be in the past.' } };
  if (issue.length < 5) return { status: 400, data: { error: 'Please describe the issue (at least 5 characters).' } };

  const db = env.DB;
  const now = Math.floor(Date.now() / 1000);

  const replay = await db
    .prepare('SELECT ref_code, name, phone, service, area, preferred_date, issue, status FROM bookings WHERE idempotency_key = ?')
    .bind(idempotency_key)
    .first();

  const settingsRows = await db.prepare('SELECT key, value FROM site_settings WHERE key IN (?, ?)').bind('company_name', 'whatsapp_raw').all();
  const settings = Object.fromEntries((settingsRows.results || []).map((r) => [r.key, r.value]));

  if (replay) {
    const msg = buildBookingWhatsAppMessage(settings.company_name || 'ZH Technical Expert', replay);
    return {
      status: 200,
      data: {
        ok: true,
        duplicate_replay: true,
        booking: replay,
        whatsapp_url: buildWhatsAppUrl(settings.whatsapp_raw, msg)
      }
    };
  }

  const fingerprint = `${phone}|${service}|${area}|${preferred_date}`.toLowerCase();
  const recentDup = await db
    .prepare('SELECT ref_code FROM bookings WHERE fingerprint = ? AND created_at > ?')
    .bind(fingerprint, now - 45)
    .first();

  if (recentDup) {
    return {
      status: 409,
      data: { error: `This booking was already submitted moments ago (Ref: ${recentDup.ref_code}).` }
    };
  }

  const todayPrefix = `ZH-${preferred_date.replace(/-/g, '')}`;
  const countRow = await db.prepare('SELECT COUNT(*) as c FROM bookings WHERE preferred_date = ?').bind(preferred_date).first();
  const seq = String((Number(countRow?.c) || 0) + 1).padStart(3, '0');
  const ref_code = `${todayPrefix}-${seq}-${Math.floor(10 + Math.random() * 89)}`;

  await db
    .prepare('INSERT INTO bookings (ref_code, idempotency_key, fingerprint, name, phone, service, area, preferred_date, issue, status, ip_address, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, \'new\', ?, ?, ?)')
    .bind(ref_code, idempotency_key, fingerprint, name, phone, service, area, preferred_date, issue, getClientIp(request), now, now)
    .run();

  await bumpDataVersion(env);
  await writeAuditLog(env, 'public', 'booking_created', ref_code, `${service} in ${area}`);

  const booking = { ref_code, name, phone, service, area, preferred_date, issue, status: 'new' };
  const waMsg = buildBookingWhatsAppMessage(settings.company_name || 'ZH Technical Expert', booking);

  return {
    status: 201,
    data: {
      ok: true,
      booking,
      whatsapp_url: buildWhatsAppUrl(settings.whatsapp_raw, waMsg)
    }
  };
}
