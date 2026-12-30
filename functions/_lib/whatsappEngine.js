export function sanitizeWaDigits(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  return digits.length >= 9 ? digits : '971500000000';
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
