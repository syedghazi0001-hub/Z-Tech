const DUBAI_AREA_COORDS = [
  { name: 'Dubai Marina', lat: 25.0805, lng: 55.1403 },
  { name: 'Downtown Dubai', lat: 25.1972, lng: 55.2744 },
  { name: 'JVC', lat: 25.0550, lng: 55.2090 },
  { name: 'Business Bay', lat: 25.1851, lng: 55.2644 },
  { name: 'JLT', lat: 25.0695, lng: 55.1413 },
  { name: 'JBR', lat: 25.0780, lng: 55.1337 },
  { name: 'Palm Jumeirah', lat: 25.1124, lng: 55.1390 },
  { name: 'Arabian Ranches', lat: 25.0566, lng: 55.2647 },
  { name: 'Dubai Hills Estate', lat: 25.1078, lng: 55.2449 },
  { name: 'Al Barsha', lat: 25.1112, lng: 55.2015 },
  { name: 'Mirdif', lat: 25.2179, lng: 55.4168 },
  { name: 'Deira', lat: 25.2697, lng: 55.3095 }
];

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestDubaiArea(lat, lng, availableAreas = []) {
  const validNames = new Set(availableAreas.map((a) => String(a.name || '').toLowerCase()));
  let best = null;
  let bestDist = Infinity;

  for (const c of DUBAI_AREA_COORDS) {
    if (validNames.size > 0 && !validNames.has(c.name.toLowerCase())) continue;
    const dist = haversineKm(lat, lng, c.lat, c.lng);
    if (dist < bestDist) {
      bestDist = dist;
      best = c.name;
    }
  }
  return best || availableAreas[0]?.name || 'Dubai Marina';
}
