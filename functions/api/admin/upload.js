import { ensureDatabase, writeAuditLog } from '../../_lib/dbEngine.js';
import { jsonResponse, requireAdmin } from '../../_lib/securityEngine.js';

const MAX_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']);

export async function onRequestPost({ request, env }) {
  await ensureDatabase(env);
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const formData = await request.formData().catch(() => null);
  const file = formData?.get('file');
  if (!file || typeof file === 'string') {
    return jsonResponse({ error: 'Please select an image file to upload.' }, 400);
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return jsonResponse({ error: 'Only JPG, PNG, WebP, GIF, or SVG images are allowed.' }, 400);
  }
  if (file.size > MAX_BYTES) {
    return jsonResponse({ error: 'Image must be smaller than 5 MB.' }, 400);
  }

  const cloudName = env?.CLOUDINARY_CLOUD_NAME || '';
  const uploadPreset = env?.CLOUDINARY_UPLOAD_PRESET || '';

  if (cloudName && uploadPreset) {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', uploadPreset);
    fd.append('folder', 'zh-technical-expert');

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: fd
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.secure_url) {
      return jsonResponse({ error: data?.error?.message || 'Cloudinary upload failed.' }, 502);
    }
    await writeAuditLog(env, auth.session.email, 'media_uploaded', 'cloudinary', data.secure_url.slice(0, 120));
    return jsonResponse({ ok: true, url: data.secure_url, provider: 'cloudinary' }, 201);
  }

  if (env?.MEDIA_BUCKET && typeof env.MEDIA_BUCKET.put === 'function') {
    const ext = (file.name.split('.').pop() || 'jpg').replace(/[^a-z0-9]/gi, '').toLowerCase();
    const key = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    await env.MEDIA_BUCKET.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type }
    });
    const publicBase = String(env?.R2_PUBLIC_URL || '').replace(/\/$/, '');
    const url = publicBase ? `${publicBase}/${key}` : `/${key}`;
    await writeAuditLog(env, auth.session.email, 'media_uploaded', 'r2', key);
    return jsonResponse({ ok: true, url, provider: 'r2' }, 201);
  }

  return jsonResponse({
    ok: false,
    not_configured: true,
    error: 'Cloudinary or R2 storage is not connected yet. Add CLOUDINARY_CLOUD_NAME & CLOUDINARY_UPLOAD_PRESET (or R2 MEDIA_BUCKET) in Cloudflare Pages Settings → Environment Variables to enable live cloud uploads.'
  }, 503);
}
