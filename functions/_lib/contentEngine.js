export async function getPublicBootstrap(env) {
  const db = env.DB;
  const [settingsRes, categoriesRes, servicesRes, areasRes, faqsRes, techRes, amcRes, projectsRes] = await Promise.all([
    db.prepare('SELECT key, value FROM site_settings').all(),
    db.prepare('SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all(),
    db.prepare('SELECT * FROM services WHERE is_active = 1 ORDER BY featured DESC, sort_order ASC, id ASC').all(),
    db.prepare('SELECT * FROM areas WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all(),
    db.prepare('SELECT * FROM faqs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all(),
    db.prepare('SELECT id, name, specialty, category_slug, assigned_areas, availability_status, image_url, phone, experience FROM technicians WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all(),
    db.prepare('SELECT * FROM amc_plans WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all(),
    db.prepare('SELECT * FROM recent_work WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all()
  ]);

  const settings = Object.fromEntries((settingsRes.results || []).map((r) => [r.key, r.value]));
  const categories = categoriesRes.results || [];
  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c]));

  const services = (servicesRes.results || []).map((s) => ({
    ...s,
    category_name: catMap[s.category_slug]?.name || 'General Maintenance',
    featured: Boolean(s.featured),
    included: safeParseJsonArray(s.included_json),
    faqs: safeParseJsonArray(s.faqs_json)
  }));

  const amc_plans = (amcRes.results || []).map((p) => ({
    ...p,
    is_popular: Boolean(p.is_popular),
    features: safeParseJsonArray(p.features_json)
  }));

  const projects = (projectsRes.results || []).map((p) => ({
    ...p,
    is_pair: Boolean(p.is_pair)
  }));

  return {
    settings,
    categories,
    services,
    areas: areasRes.results || [],
    faqs: faqsRes.results || [],
    technicians: techRes.results || [],
    amc_plans,
    projects,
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
