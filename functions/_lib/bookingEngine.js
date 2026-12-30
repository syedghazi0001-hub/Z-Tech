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
const ALLOWED_TYPES = ['service', 'site_visit', 'amc', 'monthly', 'package'];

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

  const booking_type = ALLOWED_TYPES.includes(body?.booking_type) ? body.booking_type : 'service';
  const category_slug = sanitizeText(body?.category_slug, 60);
  const name = sanitizeText(body?.name, 80);
  const phone = normalizePhone(body?.phone);
  const alt_phone = body?.alt_phone ? (normalizePhone(body.alt_phone) || sanitizeText(body.alt_phone, 24)) : '';
  const service = sanitizeText(body?.service, 300) || (booking_type === 'amc' ? 'Annual Maintenance Contract' : 'General Maintenance');
  const area = sanitizeText(body?.area, 80);
  const address = sanitizeText(body?.address, 260);
  const location_lat = sanitizeText(body?.location_lat, 24);
  const location_lng = sanitizeText(body?.location_lng, 24);
  const rawLocUrl = sanitizeText(body?.location_url, 260);
  const location_url = /^https?:\/\//i.test(rawLocUrl)
    ? rawLocUrl
    : (location_lat && location_lng ? `https://maps.google.com/?q=${location_lat},${location_lng}` : '');
  const preferred_date = sanitizeText(body?.date || body?.preferred_date, 12);
  const issue = sanitizeText(body?.issue, 600);
  const idempotency_key = sanitizeText(body?.idempotency_key, 80) || crypto.randomUUID();

  if (name.length < 2) return { status: 400, data: { error: 'Please enter your full name.' } };
  if (!phone) return { status: 400, data: { error: 'Please enter a valid primary phone number.' } };
  if (!alt_phone) return { status: 400, data: { error: 'Please enter a WhatsApp or alternate number.' } };
  if (service.length < 2) return { status: 400, data: { error: 'Please select a service.' } };
  if (area.length < 2) return { status: 400, data: { error: 'Please select your Dubai area.' } };
  if (!isValidCalendarDate(preferred_date)) return { status: 400, data: { error: 'Please choose a valid date.' } };
  if (isPastDate(preferred_date)) return { status: 400, data: { error: 'Preferred date cannot be in the past.' } };
  if (!location_url && address.length < 4 && issue.length < 4) {
    return { status: 400, data: { error: 'Please provide your exact address or share your live location.' } };
  }

  const db = env.DB;
  const now = Math.floor(Date.now() / 1000);

  const replay = await db
    .prepare('SELECT ref_code, booking_type, category_slug, name, phone, alt_phone, service, area, address, location_url, preferred_date, issue, status FROM bookings WHERE idempotency_key = ?')
    .bind(idempotency_key)
    .first();

  const settingsRows = await db.prepare('SELECT key, value FROM site_settings WHERE key IN (?, ?)').bind('company_name', 'whatsapp_raw').all();
  const settings = Object.fromEntries((settingsRows.results || []).map((r) => [r.key, r.value]));

  if (replay) {
    const msg = buildBookingWhatsAppMessage(settings.company_name || 'ZH Technical Expert', replay);
    return {
      status: 200,
      data: { ok: true, duplicate_replay: true, booking: replay, whatsapp_url: buildWhatsAppUrl(settings.whatsapp_raw, msg) }
    };
  }

  const fingerprint = `${phone}|${service}|${area}|${preferred_date}`.toLowerCase();
  const recentDup = await db
    .prepare('SELECT ref_code FROM bookings WHERE fingerprint = ? AND created_at > ?')
    .bind(fingerprint, now - 45)
    .first();

  if (recentDup) {
    return { status: 409, data: { error: `This booking was already submitted moments ago (Ref: ${recentDup.ref_code}).` } };
  }

  const todayPrefix = `ZH-${preferred_date.replace(/-/g, '')}`;
  const countRow = await db.prepare('SELECT COUNT(*) as c FROM bookings WHERE preferred_date = ?').bind(preferred_date).first();
  const seq = String((Number(countRow?.c) || 0) + 1).padStart(3, '0');
  const ref_code = `${todayPrefix}-${seq}-${Math.floor(10 + Math.random() * 89)}`;

  await db
    .prepare('INSERT INTO bookings (ref_code, idempotency_key, fingerprint, booking_type, category_slug, name, phone, alt_phone, service, area, address, location_url, location_lat, location_lng, preferred_date, issue, status, ip_address, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, \'new\', ?, ?, ?)')
    .bind(ref_code, idempotency_key, fingerprint, booking_type, category_slug, name, phone, alt_phone, service, area, address, location_url, location_lat, location_lng, preferred_date, issue, getClientIp(request), now, now)
    .run();

  await bumpDataVersion(env);
  await writeAuditLog(env, 'public', 'booking_created', ref_code, `${booking_type}: ${service} in ${area}`);

  const booking = { ref_code, booking_type, category_slug, name, phone, alt_phone, service, area, address, location_url, preferred_date, issue, status: 'new' };
  const waMsg = buildBookingWhatsAppMessage(settings.company_name || 'ZH Technical Expert', booking);

  return {
    status: 201,
    data: { ok: true, booking, whatsapp_url: buildWhatsAppUrl(settings.whatsapp_raw, waMsg) }
  };
}
