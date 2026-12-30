export function sanitizeWaDigits(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  return digits.length >= 9 ? digits : '971500000000';
}

export function buildWhatsAppUrl(phoneRaw, message) {
  const digits = sanitizeWaDigits(phoneRaw);
  return `https://wa.me/${digits}?text=${encodeURIComponent(String(message || ''))}`;
}

export function buildBookingWhatsAppMessage(companyName, booking) {
  const typeLabel =
    booking.booking_type === 'amc'
      ? 'Annual Maintenance Contract (AMC)'
      : booking.booking_type === 'site_visit'
      ? 'Free Site Visit'
      : 'Service Booking';

  const lines = [
    `Hello ${companyName || 'ZH Technical Expert'},`,
    '',
    `*New ${typeLabel} Request*`,
    `• Ref: ${booking.ref_code}`,
    `• Name: ${booking.name}`,
    `• Phone: ${booking.phone}`,
    booking.alt_phone ? `• Alt / WhatsApp: ${booking.alt_phone}` : null,
    `• Service: ${booking.service}`,
    `• Area: ${booking.area}`,
    `• Preferred Date: ${booking.preferred_date}`,
    booking.location_url ? `• Live Location: ${booking.location_url}` : null,
    `• Details: ${booking.issue}`
  ].filter(Boolean);

  return lines.join('\n');
}
