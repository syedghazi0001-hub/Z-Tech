function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function tokenMatchScore(queryTok, targetTok) {
  if (!queryTok || !targetTok) return 0;
  if (targetTok === queryTok) return 100;
  if (targetTok.startsWith(queryTok)) return 85;
  if (queryTok.length >= 3 && targetTok.includes(queryTok)) return 70;
  if (queryTok.length >= 3) {
    const dist = levenshtein(queryTok, targetTok);
    const maxAllowed = queryTok.length <= 4 ? 1 : 2;
    if (dist <= maxAllowed) return 65 - dist * 15;
  }
  return 0;
}

export function fuzzySearchServices(rawQuery, services = [], categories = []) {
  const query = String(rawQuery || '').trim().toLowerCase();
  if (!query) return [];
  const qTokens = tokenize(query);
  if (!qTokens.length) return [];

  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c]));

  const scored = services.map((s) => {
    const cat = catMap[s.category_slug];
    const nameStr = String(s.name || '').toLowerCase();
    const descStr = String(s.short_desc || '').toLowerCase();
    const svcKw = String(s.keywords || '').toLowerCase();
    const catName = String(cat?.name || s.category_name || '').toLowerCase();
    const catKw = String(cat?.keywords || '').toLowerCase();

    let total = 0;

    if (nameStr.includes(query)) total += 140;
    if (svcKw.includes(query)) total += 110;
    if (catName.includes(query)) total += 75;
    if (catKw.includes(query)) total += 65;
    if (descStr.includes(query)) total += 55;

    const nameTokens = tokenize(nameStr);
    const svcKwTokens = tokenize(svcKw);
    const catTokens = tokenize(`${catName} ${catKw}`);
    const descTokens = tokenize(descStr);

    let matchedQueryTokens = 0;
    for (const qt of qTokens) {
      let bestForToken = 0;
      for (const tt of nameTokens) bestForToken = Math.max(bestForToken, tokenMatchScore(qt, tt) * 1.3);
      for (const tt of svcKwTokens) bestForToken = Math.max(bestForToken, tokenMatchScore(qt, tt) * 1.1);
      for (const tt of catTokens) bestForToken = Math.max(bestForToken, tokenMatchScore(qt, tt) * 0.8);
      for (const tt of descTokens) bestForToken = Math.max(bestForToken, tokenMatchScore(qt, tt) * 0.65);

      if (bestForToken > 0) {
        matchedQueryTokens += 1;
        total += bestForToken;
      }
    }

    if (matchedQueryTokens === 0) return { service: s, score: 0 };
    if (matchedQueryTokens === qTokens.length && qTokens.length > 1) total += 40;

    return { service: s, score: total };
  });

  return scored
    .filter((item) => item.score >= 35)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.service);
}
