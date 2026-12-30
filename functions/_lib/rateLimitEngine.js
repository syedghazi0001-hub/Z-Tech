import { getClientIp } from './securityEngine.js';

export async function checkRateLimit(env, request, bucket, maxHits, windowSec, extraKey = '') {
  const db = env.DB;
  const nowSec = Math.floor(Date.now() / 1000);
  const ip = getClientIp(request);
  const key = `rl:${bucket}:${extraKey || ip}`.slice(0, 128);

  if (Math.random() < 0.05) {
    await db.prepare('DELETE FROM rate_limits WHERE win_start < ?').bind(nowSec - 7200).run();
  }

  const row = await db.prepare('SELECT cnt, win_start FROM rate_limits WHERE k = ?').bind(key).first();

  if (!row || nowSec - Number(row.win_start) >= windowSec) {
    await db
      .prepare('INSERT OR REPLACE INTO rate_limits (k, cnt, win_start, meta) VALUES (?, 1, ?, ?)')
      .bind(key, nowSec, ip)
      .run();
    return { ok: true, remaining: Math.max(0, maxHits - 1) };
  }

  const nextCnt = Number(row.cnt) + 1;
  if (nextCnt > maxHits) {
    const retryAfter = Math.max(1, windowSec - (nowSec - Number(row.win_start)));
    return {
      ok: false,
      retry_after_sec: retryAfter,
      error: 'Too many requests. Please wait before trying again.'
    };
  }

  await db.prepare('UPDATE rate_limits SET cnt = ? WHERE k = ?').bind(nextCnt, key).run();
  return { ok: true, remaining: Math.max(0, maxHits - nextCnt) };
}

export async function clearRateLimit(env, request, bucket, extraKey = '') {
  const ip = getClientIp(request);
  const key = `rl:${bucket}:${extraKey || ip}`.slice(0, 128);
  await env.DB.prepare('DELETE FROM rate_limits WHERE k = ?').bind(key).run();
}
