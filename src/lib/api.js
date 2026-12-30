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

export function buildWaLink(rawPhone, text) {
  const digits = String(rawPhone || '971500000000').replace(/\D/g, '') || '971500000000';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
