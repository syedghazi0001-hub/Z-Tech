export async function getPublicBootstrap(env) {
  const db = env.DB;
  const [settingsRes, servicesRes, areasRes, faqsRes, techRes] = await Promise.all([
    db.prepare('SELECT key, value FROM site_settings').all(),
    db.prepare('SELECT * FROM services WHERE is_active = 1 ORDER BY featured DESC, sort_order ASC, id ASC').all(),
    db.prepare('SELECT * FROM areas WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all(),
    db.prepare('SELECT * FROM faqs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all(),
    db.prepare('SELECT id, name, specialty, phone, experience FROM technicians WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all()
  ]);

  const settings = Object.fromEntries((settingsRes.results || []).map((r) => [r.key, r.value]));
  const services = (servicesRes.results || []).map((s) => ({
    ...s,
    featured: Boolean(s.featured),
    included: safeParseJsonArray(s.included_json),
    faqs: safeParseJsonArray(s.faqs_json)
  }));

  return {
    settings,
    services,
    areas: areasRes.results || [],
    faqs: faqsRes.results || [],
    technicians: techRes.results || [],
    data_version: Number(settings.data_version) || 1
  };
}

function safeParseJsonArray(str) {
  try {
    const parsed = JSON.parse(str || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
