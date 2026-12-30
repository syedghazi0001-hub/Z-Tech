export function buildWhatsAppUrl(whatsappRaw, message) {
  const digits = String(whatsappRaw || '971500000000').replace(/\D/g, '') || '971500000000';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildBookingWhatsAppMessage(companyName, booking) {
  return [
    `New Booking — ${companyName}`,
    `Ref: ${booking.ref_code}`,
    `Name: ${booking.name}`,
    `Phone: ${booking.phone}`,
    `Service: ${booking.service}`,
    `Area: ${booking.area}`,
    `Date: ${booking.preferred_date}`,
    `Issue: ${booking.issue}`
  ].join('\n');
}
