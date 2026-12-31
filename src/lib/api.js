export async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });
  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data.code;
    err.retryAfterSec = data.retry_after_sec || 0;
    throw err;
  }
  return data;
}

export function getLocalDateStr(offsetDays = 0) {
  const d = new Date();
  if (offsetDays) d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function normalizeWaPhone(rawPhone, fallback = '971500000000') {
  let digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return fallback;
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (/^05\d{8}$/.test(digits)) digits = '971' + digits.slice(1);
  else if (/^5\d{8}$/.test(digits)) digits = '971' + digits;
  else if (/^03\d{9}$/.test(digits)) digits = '92' + digits.slice(1);
  else if (/^3\d{9}$/.test(digits)) digits = '92' + digits;
  else if (digits.startsWith('0') && digits.length >= 9) digits = '971' + digits.slice(1);
  return digits.length >= 9 ? digits : fallback;
}

export function buildWaLink(rawPhone, text) {
  const digits = normalizeWaPhone(rawPhone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(String(text || ''))}`;
}
