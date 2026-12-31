import { getPublicBootstrap } from './contentEngine.js';

let _memCache = { payload: null, version: 0, expiresAt: 0 };
let _inflight = null;

const L1_TTL_MS = 60 * 1000;

export function invalidateMemoryCache() {
  _memCache = { payload: null, version: 0, expiresAt: 0 };
}

export async function getCoalescedBootstrap(env, request) {
  const now = Date.now();
  const edgeCache = typeof caches !== 'undefined' ? caches.default : null;
  const reqUrl = new URL(request.url);
  const cacheUrl = new URL('/api/bootstrap', reqUrl.origin);
  if (reqUrl.searchParams.has('v')) cacheUrl.searchParams.set('v', reqUrl.searchParams.get('v'));
  const cacheKey = new Request(cacheUrl.toString(), { method: 'GET' });

  // 1. Check lightweight D1 data_version row ONLY if L1 TTL expired
  if (_memCache.payload && now < _memCache.expiresAt) {
    const etag = `W/"v${_memCache.version}"`;
    if (request.headers.get('If-None-Match') === etag) {
      return new Response(null, { status: 304, headers: { ETag: etag, 'Cache-Control': 'public, max-age=15, s-maxage=30, stale-while-revalidate=600' } });
    }
    return buildCachedResponse(_memCache.payload, _memCache.version, 'L1-HIT');
  }

  // 2. Check Cloudflare Edge Cache before hitting D1
  if (edgeCache) {
    const edgeHit = await edgeCache.match(cacheKey);
    if (edgeHit) {
      const cloned = edgeHit.clone();
      const bodyText = await cloned.text();
      try {
        const parsed = JSON.parse(bodyText);
        _memCache = { payload: bodyText, version: Number(parsed?.data_version) || 1, expiresAt: now + L1_TTL_MS };
        const etag = `W/"v${_memCache.version}"`;
        if (request.headers.get('If-None-Match') === etag) {
          return new Response(null, { status: 304, headers: { ETag: etag, 'Cache-Control': 'public, max-age=15, s-maxage=30, stale-while-revalidate=600' } });
        }
        return buildCachedResponse(bodyText, _memCache.version, 'EDGE-HIT');
      } catch {
        // Fall through to D1
      }
    }
  }

  // 3. Request Coalescing: deduplicate concurrent cold-cache hits into ONE single D1 read
  if (!_inflight) {
    _inflight = (async () => {
      try {
        const data = await getPublicBootstrap(env);
        const bodyText = JSON.stringify(data);
        const version = Number(data?.data_version) || 1;
        _memCache = { payload: bodyText, version, expiresAt: Date.now() + L1_TTL_MS };
        if (edgeCache) {
          const toStore = buildCachedResponse(bodyText, version, 'EDGE-MISS');
          await edgeCache.put(cacheKey, toStore.clone());
        }
        return { bodyText, version };
      } finally {
        _inflight = null;
      }
    })();
  }

  const fresh = await _inflight;
  return buildCachedResponse(fresh.bodyText, fresh.version, 'D1-COALESCED');
}

function buildCachedResponse(bodyText, version, cacheStatus) {
  return new Response(bodyText, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=15, s-maxage=30, stale-while-revalidate=600',
      ETag: `W/"v${version}"`,
      'X-Cache-Status': cacheStatus,
      'X-Content-Type-Options': 'nosniff'
    }
  });
}
