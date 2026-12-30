import { hashPassword } from './securityEngine.js';
import { invalidateMemoryCache } from './cacheEngine.js';

let _tablesReady = false;

const DEFAULT_SETTINGS = {
  company_name: 'ZH Technical Expert',
  logo_url: '',
  tagline: 'Dubai Property & Technical Maintenance',
  hero_headline: 'One Call, We Do It All',
  hero_subtext: 'Licensed 24/7 AC, plumbing & electrical services across Dubai',
  services_heading: 'Complete Technical Services',
  topbar_text: '24/7 Service in Dubai',
  phone_display: '+971 50 000 0000',
  phone_raw: '971500000000',
  whatsapp_raw: '971500000000',
  instagram_url: 'https://www.instagram.com/zhexperts',
  facebook_url: '',
  tiktok_url: '',
  youtube_url: '',
  linkedin_url: '',
  twitter_url: '',
  snapchat_url: '',
  accent_color: '#0EA5E9',
  footer_credit: 'Demo preview by Syed Ghazi',
  data_version: '1'
};

const DEFAULT_CATEGORIES = [
  ['cooling-mep', 'Cooling & MEP', 'wind', '/images/service-ac.jpg', 'AC cooling, electrical fault finding, plumbing & water heaters.', 'ac, air conditioner, cooling, hvac, split ac, duct, chiller, thermostat, gas, plumbing, plumber, leak, pipe, drain, water heater, electrical, electrician, db board, power trip, wiring, socket, breaker', 1],
  ['interiors-finishing', 'Interiors & Finishing', 'paint-roller', '/images/service-painting.jpg', 'Painting, carpentry, gypsum, tiling, marble & villa renovations.', 'paint, painting, villa painting, wall, gypsum, false ceiling, carpentry, carpenter, door, cabinet, hinge, lock, tile, tiling, grout, waterproof, marble, polishing, renovation, remodeling', 2],
  ['cleaning-hygiene', 'Cleaning & Hygiene', 'sparkles', '/images/hero-technician.jpg', 'Deep cleaning, water tank sanitization & pest control.', 'deep clean, cleaning, move in, move out, sofa, carpet, kitchen, grease, bathroom, water tank, tank cleaning, pest control, cockroach, ants, sanitization', 3],
  ['handyman-smart', 'Handyman & Smart Fixes', 'wrench', '/images/service-electrical.jpg', 'TV mounting, glass & aluminum, appliances & smart home setup.', 'handyman, drill, mount, tv, curtain, mirror, shelf, glass, aluminum, sliding door, appliance, washer, dryer, fridge, smart home, smart lock, cctv, camera, doorbell', 4]
];

const DEFAULT_SERVICES = [
  ['ac-repair', 'AC Repair & Maintenance', 'AC Repair in Dubai', 'cooling-mep', 'wind', '/images/service-ac.jpg', 'Split, ducted, and central cooling diagnostics, coil cleaning, gas top-up, and 24/7 emergency repair.', 'In Dubai heat, weak airflow, warm vents, water dripping, or sudden thermostat faults need fast diagnosis to protect compressors and control energy bills.', 'ac, air conditioner, cooling, hvac, split, ducted, chiller, vrf, thermostat, gas refill, coil clean, compressor, dripping, not cooling, warm air', JSON.stringify(['Thermostat, capacitor, and compressor diagnostics', 'Filter and coil deep cleaning with drain line flush', 'Refrigerant leak check and gas pressure refill', '24/7 emergency breakdown callout across Dubai']), JSON.stringify([['How often should AC be serviced in Dubai?', 'Every 4 to 6 months keeps cooling efficient during peak summer.'], ['Do you handle ducted villa AC?', 'Yes, we service split, ducted, chiller, and VRF units.'], ['Is inspection free?', 'Yes, site inspection and written quote are free across standard Dubai areas.']]), 'Confirm with Hassan', 1, 1],
  ['plumbing', 'Plumbing Services', 'Plumbing Services in Dubai', 'cooling-mep', 'droplets', '/images/service-plumbing.jpg', 'Leak detection, burst pipe fixes, drain unblocking, water heater repair, and sanitary fitting.', 'Hidden wall leaks, blocked kitchen drains, low water pressure, or failing heaters can damage flooring quickly if ignored.', 'plumbing, plumber, pipe, leak, leakage, burst pipe, drain, blockage, sink, toilet, flush, shower, mixer, tap, water heater, geyser, pressure pump', JSON.stringify(['Pipe leak detection, repair, and pressure testing', 'High-pressure drain and sink unblocking', 'Water heater thermostat repair and replacement', 'Mixer tap, shower, toilet, and concealed flush tank fitting']), JSON.stringify([['Do you handle emergency burst pipes?', 'Yes, emergency plumbing dispatch runs 24/7 across Dubai.'], ['Can you fix concealed flush tanks?', 'Yes, we service standard European and local brands.'], ['Do vans carry spare fittings?', 'Yes, common valves, traps, and seals are stocked on board.']]), 'Confirm with Hassan', 1, 2],
  ['electrical', 'Electrical Services', 'Electrical Services in Dubai', 'cooling-mep', 'zap', '/images/service-electrical.jpg', 'Power trip fault finding, DB board upgrades, lighting, chandeliers, sockets, and wiring.', 'Frequent breaker trips, flickering lights, warm wall sockets, or partial power loss are safety hazards requiring proper insulated testing.', 'electrical, electrician, power trip, short circuit, db board, breaker, wiring, socket, switch, dimmer, spotlight, led, chandelier, lighting, isolator', JSON.stringify(['DB panel inspection, breaker replacement, and load balancing', 'Short circuit and earth leakage fault finding', 'LED spotlight, chandelier, and outdoor lighting setup', 'Socket, dimmer switch, and isolator installation']), JSON.stringify([['How fast do you respond to power trips?', 'Priority 24/7 dispatch aims for 45 to 90 minutes depending on area.'], ['Can you install smart switches?', 'Yes, we wire and test both neutral and non-neutral smart switches.'], ['Are safety checks included?', 'Yes, every repair is tested with insulated digital multimeters.']]), 'Confirm with Hassan', 1, 3],
  ['carpentry', 'Carpentry Services', 'Carpentry Services in Dubai', 'interiors-finishing', 'hammer', '/images/renovation-after.jpg', 'Door alignment, cabinet hinges, wardrobe repairs, custom shelving, locks, and wood flooring.', 'Swollen wooden doors, sagging cabinets, loose hinges, or jammed locks affect daily comfort and home security.', 'carpentry, carpenter, wood, door, wardrobe, cabinet, hinge, sliding track, shelf, lock, skirting, parquet, furniture assembly', JSON.stringify(['Door planing, hinge replacement, and lock fitting', 'Kitchen cabinet alignment and soft-close upgrades', 'Wardrobe sliding track repair and shelving', 'Skirting, wooden flooring fixes, and furniture assembly']), JSON.stringify([['Can you repair jammed main doors?', 'Yes, we realign frames and fit mortise or smart locks cleanly.'], ['Do you build custom TV walls?', 'Yes, including fluted wood panels and hidden cable cabinets.'], ['Do you bring standard hardware?', 'Yes, hinges and screws are carried; specialty finishes are sourced after approval.']]), 'Confirm with Hassan', 1, 4],
  ['deep-cleaning', 'Deep Cleaning', 'Deep Cleaning in Dubai', 'cleaning-hygiene', 'sparkles', '/images/hero-technician.jpg', 'Move-in/move-out cleaning, kitchen degreasing, bathroom sanitizing, sofa and villa deep clean.', 'Post-renovation dust, kitchen grease, limescale buildup, and sand inside tracks need commercial steam and safe detailing.', 'deep cleaning, clean, move in, move out, handover, kitchen degreasing, steam, sofa, mattress, carpet, villa cleaning, bathroom', JSON.stringify(['Full floor scrubbing, grout brightening, and skirting detailing', 'Kitchen cabinets, hood degreasing, and appliance exteriors', 'Bathroom descaling, glass polish, and steam sanitization', 'Window tracks, balcony wash, and AC grille dusting']), JSON.stringify([['Good for move-in handovers?', 'Yes, prepares empty apartments and villas for immediate furnishing.'], ['Do you bring equipment?', 'Yes, vacuums, steamers, and surface-safe cleaners are included.'], ['How long for a 2BR apartment?', 'Typically 4 to 6 hours depending on condition.']]), 'Confirm with Hassan', 1, 5],
  ['painting', 'Painting Services', 'Painting Services in Dubai', 'interiors-finishing', 'paint-roller', '/images/service-painting.jpg', 'Villa and apartment interior/exterior painting, move-out touch-ups, crack filling, and feature walls.', 'Scuffed walls, nail holes, yellowing ceilings, or peeling balcony paint look tired — proper sanding and masking restore a crisp finish.', 'painting, painter, paint, jotun, emulsion, wall, ceiling, crack filling, putty, move out paint, exterior, villa repaint', JSON.stringify(['Floor, furniture, and switch plate masking protection', 'Wall crack filling, putty leveling, and smooth sanding', 'Two-coat matte, silk, or washable emulsion finish', 'Sharp cut-lines, touch-ups, and clean handover inspection']), JSON.stringify([['Can you paint occupied homes?', 'Yes, all furniture and marble floors are protected with drop sheets.'], ['Do you handle move-out repainting?', 'Yes, fast turnaround white repainting for landlord handover.'], ['Custom paint colors?', 'Yes, we match Jotun and major UAE shade cards.']]), 'Confirm with Hassan', 1, 6],
  ['handyman', 'Handyman Services', 'Handyman Services in Dubai', 'handyman-smart', 'wrench', '', 'TV mounting, curtains, mirrors, shelves, picture hanging, and quick everyday fixes.', '', 'handyman, tv mount, drill, curtain, blind, mirror, shelf, frame, hanging, repair, fix', '[]', '[]', 'Confirm with Hassan', 0, 7],
  ['water-tank', 'Water Tank Cleaning', 'Water Tank Cleaning in Dubai', 'cleaning-hygiene', 'waves', '', 'Villa overhead and underground tank draining, scrubbing, and sanitization.', '', 'water tank, tank cleaning, underground tank, overhead tank, chlorination, sanitize, villa water', '[]', '[]', 'Confirm with Hassan', 0, 8],
  ['villa-renovation', 'Villa Renovation', 'Villa Renovation in Dubai', 'interiors-finishing', 'home', '', 'Complete bathroom, kitchen, and interior remodeling managed end-to-end.', '', 'villa renovation, remodeling, kitchen renovation, bathroom renovation, fit out, turnkey', '[]', '[]', 'Confirm with Hassan', 0, 9],
  ['gypsum', 'Gypsum & False Ceiling', 'Gypsum & False Ceiling in Dubai', 'interiors-finishing', 'layout-grid', '', 'Drywall partitions, LED cove ceilings, repairs, and sleek access panels.', '', 'gypsum, false ceiling, partition, drywall, cove lighting, ceiling repair, access panel', '[]', '[]', 'Confirm with Hassan', 0, 10],
  ['tiling', 'Tiling & Masonry', 'Tiling & Masonry in Dubai', 'interiors-finishing', 'grid-3x3', '', 'Broken tile replacement, grouting, silicone sealing, and waterproofing.', '', 'tiling, tile, masonry, grout, regrouting, silicone, waterproof, ceramic, porcelain', '[]', '[]', 'Confirm with Hassan', 0, 11],
  ['glass-aluminum', 'Glass & Aluminum', 'Glass & Aluminum in Dubai', 'handyman-smart', 'maximize-2', '', 'Sliding door rollers, window gaskets, shower glass, and handle fixes.', '', 'glass, aluminum, sliding door, window, roller, gasket, shower glass, balcony door', '[]', '[]', 'Confirm with Hassan', 0, 12],
  ['marble-polishing', 'Marble Polishing', 'Marble Polishing in Dubai', 'interiors-finishing', 'gem', '', 'Scratch removal, crystallization, and mirror-shine floor restoration.', '', 'marble, polishing, grinding, crystallization, floor shine, scratch removal, granite', '[]', '[]', 'Confirm with Hassan', 0, 13],
  ['appliance-repair', 'Appliance Repair', 'Appliance Repair in Dubai', 'handyman-smart', 'washing-machine', '', 'Washer, dryer, dishwasher, cooker, and refrigerator troubleshooting.', '', 'appliance, washing machine, dryer, dishwasher, oven, cooker, fridge, refrigerator', '[]', '[]', 'Confirm with Hassan', 0, 14],
  ['pest-control', 'Pest Control', 'Pest Control in Dubai', 'cleaning-hygiene', 'bug', '', 'Targeted safe treatments for ants, cockroaches, and villa protection.', '', 'pest control, cockroach, ants, bed bugs, spray, gel, termite, fumigation', '[]', '[]', 'Confirm with Hassan', 0, 15],
  ['smart-home', 'Smart Home Setup', 'Smart Home Setup in Dubai', 'handyman-smart', 'cpu', '', 'Smart thermostats, Wi-Fi door locks, video doorbells, and lighting scenes.', '', 'smart home, smart lock, nest, thermostat, cctv, camera, doorbell, wifi switch, automation', '[]', '[]', 'Confirm with Hassan', 0, 16]
];

const DEFAULT_AREAS = [
  ['dubai-marina', 'Dubai Marina', 'ac-repair', 'AC Repair in Dubai Marina', 'Fast dispatch to Marina towers and waterfront residences with chiller and ducted AC expertise.', 1],
  ['downtown-dubai', 'Downtown Dubai', 'plumbing', 'Plumbing Services in Downtown Dubai', 'Rapid apartment leak detection, drain clearing, and bathroom fixture specialists near Boulevard & Burj area.', 2],
  ['jvc', 'JVC', 'electrical', 'Electrical Services in JVC', 'Reliable electricians for Jumeirah Village Circle townhouses, villas, and residential buildings.', 3],
  ['business-bay', 'Business Bay', 'painting', 'Painting Services in Business Bay', 'Clean move-in/move-out apartment repainting and office refresh crews with flexible off-hour slots.', 4],
  ['jlt', 'JLT', 'ac-repair', 'AC Repair in JLT', '24/7 maintenance support across all Jumeirah Lakes Towers clusters.', 5],
  ['jbr', 'JBR', 'deep-cleaning', 'Deep Cleaning in JBR', 'Coastal apartment deep cleaning, salt-dust window detailing, and AC servicing.', 6],
  ['palm-jumeirah', 'Palm Jumeirah', 'plumbing', 'Villa Maintenance in Palm Jumeirah', 'Dedicated villa teams for HVAC, plumbing, exterior painting, and marble care.', 7],
  ['arabian-ranches', 'Arabian Ranches', 'carpentry', 'Carpentry & Villa Care in Arabian Ranches', 'Family villa doors, decks, water tanks, and seasonal AC tune-ups.', 8],
  ['dubai-hills', 'Dubai Hills Estate', 'electrical', 'Home Maintenance in Dubai Hills Estate', 'Smart thermostat setups, lighting, painting, and rapid handyman support.', 9],
  ['al-barsha', 'Al Barsha', 'ac-repair', 'AC & Electrical in Al Barsha', 'Same-day technician arrival across Al Barsha 1, 2, 3, and Barsha South.', 10],
  ['mirdif', 'Mirdif', 'painting', 'Villa Painting & Repairs in Mirdif', 'Complete interior/exterior painting, plumbing, and AC service for Mirdif villas.', 11],
  ['deira', 'Deira', 'electrical', 'Technical Services in Deira', '24/7 commercial and residential electrical, plumbing, and AC troubleshooting.', 12]
];

const DEFAULT_FAQS = [
  ['Qeemat kaise tay hoti hai? (How is pricing decided?)', 'Our technician inspects the issue during a free site visit and shares a clear written quote before starting any work. No hidden fees are added later.', 1],
  ['Kya site visit muft hai? (Is the site visit free?)', 'Yes. Inspection and quotation are free across Dubai. You decide whether to proceed after seeing the exact breakdown.', 2],
  ['Technician kitni der mein aate hain? (How fast do you arrive?)', 'For 24/7 emergencies like power trips, active leaks, or AC failure, dispatch aims for 45–90 minutes depending on your community. Standard jobs are scheduled same-day.', 3],
  ['Kya kaam ki guarantee hoti hai? (Do you offer a warranty?)', 'Yes, repairs and installations include a workmanship guarantee. Exact duration is confirmed upfront based on the trade and parts used.', 4],
  ['Payment kab karni hoti hai? (When do I pay?)', 'For standard repairs and maintenance, you pay only after the work is finished and verified by you. Major renovations follow agreed milestone schedules.', 5],
  ['Kin ilaaqon mein service milti hai? (Which areas do you cover?)', 'We cover Dubai Marina, Downtown Dubai, Business Bay, JVC, JLT, JBR, Palm Jumeirah, Arabian Ranches, Dubai Hills Estate, Al Barsha, Mirdif, and Deira.', 6]
];

const SERVICE_BACKFILL_META = Object.fromEntries(
  DEFAULT_SERVICES.map((s) => [s[0], { category_slug: s[3], keywords: s[8] }])
);

async function safeAlter(db, sql) {
  try { await db.prepare(sql).run(); } catch {}
}

export async function ensureDatabase(env) {
  if (_tablesReady) return;
  const db = env.DB;
  const now = Math.floor(Date.now() / 1000);

  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, icon TEXT NOT NULL DEFAULT \'layers\', image_url TEXT NOT NULL DEFAULT \'\', short_desc TEXT NOT NULL DEFAULT \'\', keywords TEXT NOT NULL DEFAULT \'\', sort_order INTEGER NOT NULL DEFAULT 100, is_active INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS services (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, page_title TEXT NOT NULL, category_slug TEXT NOT NULL DEFAULT \'cooling-mep\', icon TEXT NOT NULL DEFAULT \'wrench\', image_url TEXT NOT NULL DEFAULT \'\', short_desc TEXT NOT NULL, problem_desc TEXT NOT NULL DEFAULT \'\', keywords TEXT NOT NULL DEFAULT \'\', included_json TEXT NOT NULL DEFAULT \'[]\', faqs_json TEXT NOT NULL DEFAULT \'[]\', price_note TEXT NOT NULL DEFAULT \'Confirm with Hassan\', featured INTEGER NOT NULL DEFAULT 0, sort_order INTEGER NOT NULL DEFAULT 100, is_active INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS areas (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, showcase_service TEXT NOT NULL DEFAULT \'ac-repair\', showcase_title TEXT NOT NULL, note TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 100, is_active INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS technicians (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, specialty TEXT NOT NULL, category_slug TEXT NOT NULL DEFAULT \'all\', assigned_areas TEXT NOT NULL DEFAULT \'All Dubai\', availability_status TEXT NOT NULL DEFAULT \'available\', image_url TEXT NOT NULL DEFAULT \'\', phone TEXT NOT NULL DEFAULT \'\', experience TEXT NOT NULL DEFAULT \'\', is_active INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 100, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS amc_plans (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, subtitle TEXT NOT NULL DEFAULT \'\', price_note TEXT NOT NULL DEFAULT \'Confirm with Hassan\', badge TEXT NOT NULL DEFAULT \'\', features_json TEXT NOT NULL DEFAULT \'[]\', is_popular INTEGER NOT NULL DEFAULT 0, sort_order INTEGER NOT NULL DEFAULT 100, is_active INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_amc_sort ON amc_plans (sort_order ASC)'),
    db.prepare('CREATE TABLE IF NOT EXISTS recent_work (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, tag TEXT NOT NULL DEFAULT \'Project\', description TEXT NOT NULL DEFAULT \'\', before_image_url TEXT NOT NULL DEFAULT \'\', after_image_url TEXT NOT NULL DEFAULT \'\', is_pair INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 100, is_active INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_recent_work_sort ON recent_work (sort_order ASC)'),
    db.prepare('CREATE TABLE IF NOT EXISTS faqs (id INTEGER PRIMARY KEY AUTOINCREMENT, question TEXT NOT NULL, answer TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 100, is_active INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS bookings (id INTEGER PRIMARY KEY AUTOINCREMENT, ref_code TEXT UNIQUE NOT NULL, idempotency_key TEXT UNIQUE NOT NULL, fingerprint TEXT NOT NULL, booking_type TEXT NOT NULL DEFAULT \'service\', category_slug TEXT NOT NULL DEFAULT \'\', name TEXT NOT NULL, phone TEXT NOT NULL, alt_phone TEXT NOT NULL DEFAULT \'\', service TEXT NOT NULL, area TEXT NOT NULL, location_url TEXT NOT NULL DEFAULT \'\', location_lat TEXT NOT NULL DEFAULT \'\', location_lng TEXT NOT NULL DEFAULT \'\', preferred_date TEXT NOT NULL, issue TEXT NOT NULL, status TEXT NOT NULL DEFAULT \'new\', admin_notes TEXT NOT NULL DEFAULT \'\', ip_address TEXT NOT NULL DEFAULT \'\', created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS admin_users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT \'admin\', created_at INTEGER NOT NULL, last_login_at INTEGER NOT NULL DEFAULT 0)'),
    db.prepare('CREATE TABLE IF NOT EXISTS rate_limits (k TEXT PRIMARY KEY, cnt INTEGER NOT NULL, win_start INTEGER NOT NULL, meta TEXT NOT NULL DEFAULT \'\')'),
    db.prepare('CREATE TABLE IF NOT EXISTS audit_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, actor TEXT NOT NULL, action TEXT NOT NULL, target TEXT NOT NULL, detail TEXT NOT NULL DEFAULT \'\', created_at INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_categories_sort ON categories (sort_order ASC)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings (status)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings (preferred_date)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_bookings_created ON bookings (created_at DESC)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_bookings_fp ON bookings (fingerprint, created_at)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_services_sort ON services (featured DESC, sort_order ASC)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_areas_sort ON areas (sort_order ASC)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_tech_sort ON technicians (sort_order ASC)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_faqs_sort ON faqs (sort_order ASC)')
  ]);

  await safeAlter(db, "ALTER TABLE services ADD COLUMN category_slug TEXT NOT NULL DEFAULT 'cooling-mep'");
  await safeAlter(db, "ALTER TABLE services ADD COLUMN keywords TEXT NOT NULL DEFAULT ''");
  await safeAlter(db, "ALTER TABLE technicians ADD COLUMN category_slug TEXT NOT NULL DEFAULT 'all'");
  await safeAlter(db, "ALTER TABLE technicians ADD COLUMN assigned_areas TEXT NOT NULL DEFAULT 'All Dubai'");
  await safeAlter(db, "ALTER TABLE technicians ADD COLUMN availability_status TEXT NOT NULL DEFAULT 'available'");
  await safeAlter(db, "ALTER TABLE technicians ADD COLUMN image_url TEXT NOT NULL DEFAULT ''");
  await safeAlter(db, "ALTER TABLE bookings ADD COLUMN booking_type TEXT NOT NULL DEFAULT 'service'");
  await safeAlter(db, "ALTER TABLE bookings ADD COLUMN category_slug TEXT NOT NULL DEFAULT ''");
  await safeAlter(db, "ALTER TABLE bookings ADD COLUMN alt_phone TEXT NOT NULL DEFAULT ''");
  await safeAlter(db, "ALTER TABLE bookings ADD COLUMN location_url TEXT NOT NULL DEFAULT ''");
  await safeAlter(db, "ALTER TABLE bookings ADD COLUMN location_lat TEXT NOT NULL DEFAULT ''");
  await safeAlter(db, "ALTER TABLE bookings ADD COLUMN location_lng TEXT NOT NULL DEFAULT ''");
  await safeAlter(db, "ALTER TABLE bookings ADD COLUMN address TEXT NOT NULL DEFAULT ''");
  await safeAlter(db, "ALTER TABLE amc_plans ADD COLUMN billing_cycle TEXT NOT NULL DEFAULT 'annual'");
  await safeAlter(db, 'CREATE INDEX IF NOT EXISTS idx_services_cat ON services (category_slug)');

  const settingCount = await db.prepare('SELECT COUNT(*) as c FROM site_settings').first();
  if (!settingCount || Number(settingCount.c) === 0) {
    const stmts = Object.entries(DEFAULT_SETTINGS).map(([k, v]) =>
      db.prepare('INSERT OR IGNORE INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)').bind(k, v, now)
    );
    await db.batch(stmts);
  }

  const catCount = await db.prepare('SELECT COUNT(*) as c FROM categories').first();
  if (!catCount || Number(catCount.c) === 0) {
    await db.batch(DEFAULT_CATEGORIES.map((c) =>
      db.prepare('INSERT OR IGNORE INTO categories (slug, name, icon, image_url, short_desc, keywords, sort_order, is_active, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)').bind(...c, now)
    ));
  }

  const svcCount = await db.prepare('SELECT COUNT(*) as c FROM services').first();
  if (!svcCount || Number(svcCount.c) === 0) {
    const stmts = DEFAULT_SERVICES.map((s) =>
      db.prepare('INSERT OR IGNORE INTO services (slug, name, page_title, category_slug, icon, image_url, short_desc, problem_desc, keywords, included_json, faqs_json, price_note, featured, sort_order, is_active, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)').bind(...s, now)
    );
    await db.batch(stmts);
  } else {
    const backfillStmts = Object.entries(SERVICE_BACKFILL_META).map(([slug, meta]) =>
      db.prepare("UPDATE services SET category_slug = ?, keywords = CASE WHEN keywords = '' THEN ? ELSE keywords END WHERE slug = ? AND (keywords = '' OR category_slug IS NULL)").bind(meta.category_slug, meta.keywords, slug)
    );
    await db.batch(backfillStmts);
  }

  const areaCount = await db.prepare('SELECT COUNT(*) as c FROM areas').first();
  if (!areaCount || Number(areaCount.c) === 0) {
    const stmts = DEFAULT_AREAS.map((a) =>
      db.prepare('INSERT OR IGNORE INTO areas (slug, name, showcase_service, showcase_title, note, sort_order, is_active, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)').bind(...a, now)
    );
    await db.batch(stmts);
  }

  const faqCount = await db.prepare('SELECT COUNT(*) as c FROM faqs').first();
  if (!faqCount || Number(faqCount.c) === 0) {
    const stmts = DEFAULT_FAQS.map((f) =>
      db.prepare('INSERT OR IGNORE INTO faqs (question, answer, sort_order, is_active, updated_at) VALUES (?, ?, ?, 1, ?)').bind(...f, now)
    );
    await db.batch(stmts);
  }

  const adminEmail = (env?.ADMIN_EMAIL || 'admin@zhexperts.local').toLowerCase();
  const adminPassword = env?.ADMIN_PASSWORD || '';
  if (adminPassword) {
    const existing = await db.prepare('SELECT id FROM admin_users WHERE email = ?').bind(adminEmail).first();
    if (!existing) {
      const pwHash = await hashPassword(adminPassword);
      await db.prepare('INSERT INTO admin_users (email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)')
        .bind(adminEmail, 'ZH Admin', pwHash, 'admin', now)
        .run();
    }
  }

  const techCount = await db.prepare('SELECT COUNT(*) as c FROM technicians').first();
  if (!techCount || Number(techCount.c) === 0) {
    const starterTechs = [
      ['Technician 1 (Update in Admin)', 'AC & HVAC Specialist', 'cooling-mep', 'Dubai Marina, JLT, JBR', 'available', '', '', 'Confirm exp.', 1],
      ['Technician 2 (Update in Admin)', 'Plumbing & Leak Expert', 'cooling-mep', 'Downtown Dubai, Business Bay', 'available', '', '', 'Confirm exp.', 2],
      ['Technician 3 (Update in Admin)', 'Electrical & DB Specialist', 'cooling-mep', 'JVC, Al Barsha, Dubai Hills Estate', 'available', '', '', 'Confirm exp.', 3],
      ['Technician 4 (Update in Admin)', 'Carpentry & Finishing', 'interiors-finishing', 'Arabian Ranches, Palm Jumeirah', 'available', '', '', 'Confirm exp.', 4],
      ['Technician 5 (Update in Admin)', 'All-Rounder Maintenance Lead', 'all', 'All Dubai', 'available', '', '', 'Confirm exp.', 5]
    ];
    await db.batch(starterTechs.map((t) =>
      db.prepare('INSERT INTO technicians (name, specialty, category_slug, assigned_areas, availability_status, image_url, phone, experience, is_active, sort_order, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)').bind(...t, now)
    ));
  }


  const amcCount = await db.prepare('SELECT COUNT(*) as c FROM amc_plans').first();
  if (!amcCount || Number(amcCount.c) === 0) {
    const starterPlans = [
      ['apartment-essential', 'Apartment Essential', 'Studios, 1BR & 2BR Apartments', 'Confirm with Hassan', '', JSON.stringify(['2 scheduled AC preventive services / year', '1 electrical & DB safety inspection / year', '1 plumbing & leak check / year', 'Priority 24/7 emergency callout support']), 0, 1],
      ['villa-complete', 'Villa Complete Care', 'Townhouses & Family Villas', 'Confirm with Hassan', 'Most Popular', JSON.stringify(['3 scheduled AC services across all zones / year', '2 full electrical & plumbing inspections / year', '1 water tank sanitization check / year', '1 handyman / carpentry tune-up visit']), 1, 2],
      ['commercial-pro', 'Commercial & Office Pro', 'Offices, Clinics & Retail Spaces', 'Confirm with Hassan', '', JSON.stringify(['Quarterly HVAC & filter deep maintenance', 'Bi-annual DB panel load & safety testing', 'Off-hours & weekend visit scheduling', 'Monthly service log & warranty documentation']), 0, 3]
    ];
    await db.batch(starterPlans.map((p) =>
      db.prepare('INSERT OR IGNORE INTO amc_plans (slug, name, subtitle, price_note, badge, features_json, is_popular, sort_order, is_active, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)').bind(...p, now)
    ));
  }

  const rwCount = await db.prepare('SELECT COUNT(*) as c FROM recent_work').first();
  if (!rwCount || Number(rwCount.c) === 0) {
    const starterProjects = [
      ['Repainting & AC Vent Finish', 'Before / After Pair', 'Wall patching, fresh two-coat emulsion painting, and AC vent detailing for a Dubai apartment handover.', '/images/renovation-before.jpg', '/images/renovation-after.jpg', 1, 1],
      ['Split AC Servicing & Gas Check', 'HVAC Project', 'Full coil cleaning, drain line flush, and refrigerant pressure balancing for peak Dubai cooling.', '', '/images/service-ac.jpg', 0, 2],
      ['Luxury Kitchen Piping & Mixer', 'Plumbing Project', 'Concealed leak repair and chrome mixer upgrade with pressure testing.', '', '/images/service-plumbing.jpg', 0, 3],
      ['DB Board Inspection & Safety Test', 'Electrical Project', 'Thermal load balancing, breaker upgrade, and earth leakage safety testing.', '', '/images/service-electrical.jpg', 0, 4]
    ];
    await db.batch(starterProjects.map((pr) =>
      db.prepare('INSERT INTO recent_work (title, tag, description, before_image_url, after_image_url, is_pair, sort_order, is_active, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)').bind(...pr, now)
    ));
  }

  _tablesReady = true;
}

export async function bumpDataVersion(env) {
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare('SELECT value FROM site_settings WHERE key = ?').bind('data_version').first();
  const next = (Number(row?.value) || 0) + 1;
  await env.DB
    .prepare('INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)')
    .bind('data_version', String(next), now)
    .run();
  invalidateMemoryCache();
  return next;
}

export async function writeAuditLog(env, actor, action, target, detail = '') {
  const now = Math.floor(Date.now() / 1000);
  await env.DB
    .prepare('INSERT INTO audit_logs (actor, action, target, detail, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(String(actor).slice(0, 80), String(action).slice(0, 60), String(target).slice(0, 80), String(detail).slice(0, 240), now)
    .run();
}
