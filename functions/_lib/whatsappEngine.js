export function sanitizeWaDigits(raw, fallback = '971500000000') {
  let digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) return fallback;
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (/^05\d{8}$/.test(digits)) digits = '971' + digits.slice(1);
  else if (/^5\d{8}$/.test(digits)) digits = '971' + digits;
  else if (/^03\d{9}$/.test(digits)) digits = '92' + digits.slice(1);
  else if (/^3\d{9}$/.test(digits)) digits = '92' + digits;
  else if (digits.startsWith('0') && digits.length >= 9) digits = '971' + digits.slice(1);
  return digits.length >= 9 ? digits : fallback;
}

export function buildWhatsAppUrl(phoneRaw, message) {
  const digits = sanitizeWaDigits(phoneRaw);
  return `https://wa.me/${digits}?text=${encodeURIComponent(String(message || ''))}`;
}

export function buildBookingWhatsAppMessage(companyName, booking) {
  const typeLabel = booking.booking_type === 'amc' ? 'Annual Maintenance Contract (AMC)' : 'Service Booking';
  const lines = [
    `Hello ${companyName || 'ZH Technical Expert'},`,
    '',
    `*New ${typeLabel}*`,
    `• Ref: ${booking.ref_code}`,
    `• Name: ${booking.name}`,
    `• Phone: ${booking.phone}`,
    booking.alt_phone ? `• WhatsApp / Alt: ${booking.alt_phone}` : null,
    `• Service: ${booking.service}`,
    `• Area: ${booking.area}`,
    booking.address ? `• Address: ${booking.address}` : null,
    booking.location_url ? `• Live Location: ${booking.location_url}` : null,
    `• Preferred Date: ${booking.preferred_date}`,
    booking.issue ? `• Details: ${booking.issue}` : null
  ].filter(Boolean);

  return lines.join('\n');
}
